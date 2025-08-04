
"use client"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { Button } from "@/components/ui/button"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { useToast } from "@/hooks/use-toast"
import { supabase } from "@/lib/supabaseClient"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { useAuth } from "@/contexts/authContext"
import { useEffect } from "react"

const formSchema = z.object({
  email: z.string().email("Please enter a valid email address."),
  password: z.string().min(1, "Password is required."),
})

export default function LoginPage() {
  const { toast } = useToast()
  const router = useRouter()
  const { user, profile, loading } = useAuth();

  // Redirect if user is already logged in and profile is loaded
  useEffect(() => {
    if (!loading && user && profile) {
      if (profile.role === 'owner') router.push('/dashboard/owner');
      else if (profile.role === 'admin') router.push('/dashboard/admin');
      else if (profile.role === 'lecturer') router.push('/dashboard/lecturer');
      else if (profile.role === 'student') router.push('/dashboard/student');
      else router.push('/dashboard');
    }
  }, [user, profile, loading, router]);


  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  })

  async function onSubmit(values: z.infer<typeof formSchema>) {
    const { email, password } = values

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      toast({
        title: "Login Failed",
        description: error.message,
        variant: "destructive",
      })
      return
    }

    // The onAuthStateChange listener in AuthProvider will handle the profile fetching
    // and the useEffect hook above will handle the redirect.
    toast({
      title: "Login Successful!",
      description: "Redirecting to your dashboard...",
    })
    // No router.push or router.refresh here.
  }

  return (
    <div className="bg-background">
      <main className="container mx-auto px-4 py-16 flex items-center justify-center min-h-[calc(100vh-12rem)]">
        <Card className="shadow-xl max-w-md w-full">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl font-bold font-headline">Welcome Back</CardTitle>
            <CardDescription>Log in to access your dashboard.</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email Address</FormLabel>
                      <FormControl>
                        <Input type="email" placeholder="you@example.com" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Password</FormLabel>
                      <FormControl>
                        <Input type="password" placeholder="••••••••" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" className="w-full">Log In</Button>
              </form>
            </Form>
            <p className="text-center text-sm text-muted-foreground mt-6">
                Don't have an account?{' '}
                <Link href="/signup" className="font-semibold text-primary hover:underline">
                  Sign Up
                </Link>
            </p>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
