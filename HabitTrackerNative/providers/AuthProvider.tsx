import React, { createContext, useContext, useEffect, useState } from "react"
import * as WebBrowser from "expo-web-browser"
import * as Linking from "expo-linking"
import { Alert } from "react-native"
import { Session, User } from "@supabase/supabase-js"
import { supabase } from "../constants/supabaseClient"

WebBrowser.maybeCompleteAuthSession()

// what we'll pass around in context
type AuthContextType = {
  user: User | null
  session: Session | null
  signInWithGoogle: () => Promise<void>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  session: null,
  signInWithGoogle: async () => { },
  signOut: async () => { }
})

export const AuthProvider: React.FC<React.PropsWithChildren> = ({ children }) => {
  const [session, setSession] = useState<Session | null>(null)

  // existing session on load?  listen for changes
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session ?? null))
    const { data: sub } = supabase.auth.onAuthStateChange((_event, sess) => setSession(sess))
    return () => sub.subscription.unsubscribe()
  }, [])

  // login with google, only we support for now
  const signInWithGoogle = async () => {
    try {
      const redirectTo = "habittracker://auth"

      // can remove, debugging 
      const client = supabase as any
      if (!client.supabaseUrl || !client.supabaseKey) {
        Alert.alert("Missing supabase config")
        return
      }

      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo,
          skipBrowserRedirect: true, // give the url to open 
          scopes: "email profile"
        }
      })

      if (error) {
        console.error("error signing in:", error.message)
        Alert.alert("Google sign-in failed", error.message)
        return
      }

      const authUrl = data?.url
      if (!authUrl) {
        Alert.alert("No auth URL back from supabase")
        return
      }

      try { await WebBrowser.warmUpAsync() } catch { }

      console.log("opening browser for google:", authUrl)
      const result = await WebBrowser.openAuthSessionAsync(authUrl, redirectTo)

      try { await WebBrowser.coolDownAsync() } catch { }

      if (result.type === "success") {
        console.log("all good, back with:", result.url)

        // implicit tokens first
        const frag = result.url.split("#")[1] || ""
        const qry = result.url.split("?")[1] || ""
        const params = new URLSearchParams(frag || qry)
        const access_token = params.get("access_token")
        const refresh_token = params.get("refresh_token")
        if (access_token && refresh_token) {
          const { error: setErr } = await supabase.auth.setSession({ access_token, refresh_token })
          if (setErr) {
            Alert.alert("Auth exchange failed", setErr.message)
            return
          }
          return
        }

        // pkce fallback
        const m = result.url.match(/[?&]code=([^&]+)/)
        const s = result.url.match(/[?&]state=([^&]+)/)
        const authCode = m ? decodeURIComponent(m[1]) : null
        const state = s ? decodeURIComponent(s[1]) : null
        if (authCode) {
          let exErr: any = null
          try {
            const resObj = await (supabase.auth as any).exchangeCodeForSession({ authCode, state, redirectTo })
            exErr = resObj?.error ?? null
          } catch {
            try {
              const resStr = await (supabase.auth as any).exchangeCodeForSession(authCode)
              exErr = resStr?.error ?? null
            } catch {
              const resObj2 = await (supabase.auth as any).exchangeCodeForSession({ authCode, redirectTo })
              exErr = resObj2?.error ?? null
            }
          }

          if (exErr) {
            console.log("exchangeCodeForSession error:", exErr.message || exErr)
            Alert.alert("Auth exchange failed", String(exErr.message || exErr))
            return
          }
        }
      } else if (result.type === "cancel") {
        console.log("user cancelled sign in")
      } else {
        console.log("browser closed with:", result.type)
      }
    } catch (err: any) {
      console.error("unexpected error:", err)
      Alert.alert("Unexpected error", String(err?.message ?? err))
    }
  }

  const signOut = async () => {
    try {
      await supabase.auth.signOut()
      setSession(null)
    } catch (err: any) {
      Alert.alert("sign out failed", String(err?.message ?? err))
    }
  }

  const user = session?.user ?? null

  // log any deep links we get back
  useEffect(() => {
    const sub = Linking.addEventListener("url", ({ url }) => {
      console.log("got deep link:", url)
    })
    return () => sub.remove()
  }, [])

  return (
    <AuthContext.Provider value={{ user, session, signInWithGoogle, signOut }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
