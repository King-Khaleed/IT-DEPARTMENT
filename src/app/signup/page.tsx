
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import { supabase } from "@/lib/supabaseClient"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { useAuth } from "@/contexts/authContext"
import { useEffect, useState } from "react"

const formSchema = z.object({
  fullName: z.string().min(2, "Full name must be at least 2 characters."),
  email: z.string().email("Please enter a valid email address."),
  password: z.string().min(8, "Password must be at least 8 characters."),
  role: z.enum(["student", "lecturer", "admin"], {
    required_error: "You need to select a role.",
  }),
});

export default function SignupPage() {
  const { toast } = useToast()
  const router = useRouter()
  const { user, profile, loading } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Redirect if user is already logged in and profile is loaded
  useEffect(() => {
    if (!loading && user && profile) {
      router.replace(`/dashboard`);
    }
  }, [user, profile, loading, router]);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      fullName: "",
      email: "",
      password: "",
    },
  })

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsSubmitting(true);
    const { email, password, fullName, role } = values

    // Step 1: Create the user in Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
          // Pass metadata to be used by database triggers, if any exist.
          // This is a robust way to ensure profile data is linked on creation.
          data: {
              full_name: fullName,
              role: role,
          }
      }
    });

    if (authError || !authData.user) {
      toast({
        title: "Signup Failed",
        description: authError?.message || "An unknown authentication error occurred.",
        variant: "destructive",
      })
      setIsSubmitting(false);
      return;
    }

    // Step 2: Manually insert the profile as a fallback/primary method.
    // This makes the flow independent of database triggers.
    const { error: profileError } = await supabase
      .from('profiles')
      .insert({
        id: authData.user.id,
        full_name: fullName,
        email: email,
        role: role,
      });

    if (profileError) {
        // This is the critical error you are seeing.
        console.error("Error inserting profile:", profileError);
        toast({
            title: "Signup Failed",
            description: `Database error saving new user. ${profileError.message}`,
            variant: "destructive",
        })
        // Optional: Consider deleting the auth user if profile insertion fails
        // to prevent orphaned auth users.
        // await supabase.auth.admin.deleteUser(authData.user.id);
        setIsSubmitting(false);
        return;
    }

    toast({
        title: "Account Created!",
        description: "You are now being logged in and redirected...",
    });
    
    // The onAuthStateChange listener in AuthProvider will handle fetching
    // the new profile and redirecting the user to their dashboard.
  }
  
  if (loading || (user && profile)) {
    return (
        <div className="flex justify-center items-center h-screen">
          <p>Loading...</p>
        </div>
    );
  }

  return (
    <div className="bg-background">
      <main className="container mx-auto px-4 py-16 flex items-center justify-center min-h-[calc(100vh-12rem)]">
        <Card className="shadow-xl max-w-md w-full">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl font-bold font-headline">Create an Account</CardTitle>
            <CardDescription>Join our university's digital campus.</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="fullName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full Name</FormLabel>
                      <FormControl>
                        <Input placeholder="John Doe" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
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
                 <FormField
                  control={form.control}
                  name="role"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Role</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select your role" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="student">Student</SelectItem>
                          <SelectItem value="lecturer">Lecturer</SelectItem>
                          <SelectItem value="admin">Admin</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" className="w-full !mt-6" disabled={isSubmitting}>
                    {isSubmitting ? "Creating account..." : "Create Account"}
                </Button>
              </form>
            </Form>
             <p className="text-center text-sm text-muted-foreground mt-6">
                Already have an account?{' '}
                <Link href="/login" className="font-semibold text-primary hover:underline">
                  Log In
                </Link>
            </p>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
