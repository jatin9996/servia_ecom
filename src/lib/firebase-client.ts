"use client";

import { initializeApp, getApps, type FirebaseApp } from "firebase/app";
import {
  connectAuthEmulator,
  getAuth,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  type Auth,
  type ConfirmationResult,
} from "firebase/auth";

export type PhoneAuthConfig = {
  mode: "simulated" | "test" | "firebase";
  provider: "firebase" | "simulated";
  firebase: {
    apiKey: string;
    authDomain: string;
    projectId: string;
    appId: string;
    emulatorHost: string | null;
  } | null;
};

let confirmation: ConfirmationResult | null = null;
let recaptcha: RecaptchaVerifier | null = null;
let emulatorConnected = false;

export async function loadPhoneAuthConfig(): Promise<PhoneAuthConfig> {
  const response = await fetch("/api/auth/phone-config");
  const data = (await response.json()) as PhoneAuthConfig & { error?: string };
  if (!response.ok) {
    throw new Error(data.error ?? "Could not load phone authentication.");
  }
  return data;
}

function getFirebaseApp(config: NonNullable<PhoneAuthConfig["firebase"]>): FirebaseApp {
  const existing = getApps()[0];
  if (existing) return existing;
  return initializeApp({
    apiKey: config.apiKey,
    authDomain: config.authDomain,
    projectId: config.projectId,
    appId: config.appId,
  });
}

function getFirebaseAuth(config: NonNullable<PhoneAuthConfig["firebase"]>): Auth {
  const auth = getAuth(getFirebaseApp(config));
  if (config.emulatorHost && !emulatorConnected) {
    connectAuthEmulator(auth, `http://${config.emulatorHost}`, {
      disableWarnings: true,
    });
    auth.settings.appVerificationDisabledForTesting = true;
    emulatorConnected = true;
  }
  return auth;
}

export async function sendFirebaseOtp(
  config: NonNullable<PhoneAuthConfig["firebase"]>,
  phone: string,
  containerId: string,
) {
  const auth = getFirebaseAuth(config);
  recaptcha?.clear();
  recaptcha = new RecaptchaVerifier(auth, containerId, { size: "invisible" });
  confirmation = await signInWithPhoneNumber(auth, `+91${phone}`, recaptcha);
}

export async function confirmFirebaseOtp(code: string) {
  if (!confirmation) {
    throw new Error("Request a new OTP before verifying.");
  }
  const credential = await confirmation.confirm(code);
  return credential.user.getIdToken();
}

export function resetFirebaseOtp() {
  confirmation = null;
  recaptcha?.clear();
  recaptcha = null;
}
