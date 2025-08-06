import React from "react";
import { Redirect } from "expo-router";
import { useAuth } from "../providers/AuthProvider";


export default function Index() {
  const { user } = useAuth()
  if (!user) return <Redirect href="/sign-in" />

  // after login, start the habit setup flow here
  return <Redirect href="/study-consent" />
}



