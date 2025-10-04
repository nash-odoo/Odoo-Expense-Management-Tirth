"use client"

import React from "react"
import { DebugLoginForm } from "@/components/auth/debug-login-form"
import Link from "next/link"

export default function DebugLoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-4xl space-y-6">
        <DebugLoginForm />
        
        <div className="text-center">
          <span className="text-muted-foreground">Back to normal login? </span>
          <Link href="/login" className="text-primary hover:underline font-medium">
            Normal Login
          </Link>
        </div>
      </div>
    </div>
  )
}
