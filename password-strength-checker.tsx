"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { CheckCircle, XCircle, Eye, EyeOff, Shield, AlertTriangle } from 'lucide-react'
import { Button } from "@/components/ui/button"

interface PasswordCriteria {
  length: boolean
  lowercase: boolean
  uppercase: boolean
  numbers: boolean
  symbols: boolean
  noCommonPatterns: boolean
}

interface StrengthResult {
  score: number
  level: 'Very Weak' | 'Weak' | 'Fair' | 'Good' | 'Strong'
  color: string
  criteria: PasswordCriteria
  suggestions: string[]
}

export default function Component() {
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [strength, setStrength] = useState<StrengthResult>({
    score: 0,
    level: 'Very Weak',
    color: 'bg-red-500',
    criteria: {
      length: false,
      lowercase: false,
      uppercase: false,
      numbers: false,
      symbols: false,
      noCommonPatterns: false
    },
    suggestions: []
  })

  const commonPatterns = [
    /123456/,
    /password/i,
    /qwerty/i,
    /abc123/i,
    /admin/i,
    /letmein/i,
    /welcome/i,
    /monkey/i,
    /dragon/i,
    /master/i
  ]

  const evaluatePassword = (pwd: string): StrengthResult => {
    const criteria: PasswordCriteria = {
      length: pwd.length >= 8,
      lowercase: /[a-z]/.test(pwd),
      uppercase: /[A-Z]/.test(pwd),
      numbers: /[0-9]/.test(pwd),
      symbols: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~`]/.test(pwd),
      noCommonPatterns: !commonPatterns.some(pattern => pattern.test(pwd))
    }

    let score = 0
    const suggestions: string[] = []

    // Calculate score based on criteria
    if (criteria.length) score += 20
    else suggestions.push("Use at least 8 characters")

    if (criteria.lowercase) score += 15
    else suggestions.push("Include lowercase letters")

    if (criteria.uppercase) score += 15
    else suggestions.push("Include uppercase letters")

    if (criteria.numbers) score += 15
    else suggestions.push("Include numbers")

    if (criteria.symbols) score += 20
    else suggestions.push("Include symbols (!@#$%^&*)")

    if (criteria.noCommonPatterns) score += 15
    else suggestions.push("Avoid common patterns like 'password' or '123456'")

    // Bonus points for longer passwords
    if (pwd.length >= 12) score += 10
    if (pwd.length >= 16) score += 10

    // Determine strength level and color
    let level: StrengthResult['level']
    let color: string

    if (score >= 90) {
      level = 'Strong'
      color = 'bg-green-500'
    } else if (score >= 70) {
      level = 'Good'
      color = 'bg-blue-500'
    } else if (score >= 50) {
      level = 'Fair'
      color = 'bg-yellow-500'
    } else if (score >= 30) {
      level = 'Weak'
      color = 'bg-orange-500'
    } else {
      level = 'Very Weak'
      color = 'bg-red-500'
    }

    return {
      score: Math.min(score, 100),
      level,
      color,
      criteria,
      suggestions: suggestions.slice(0, 3) // Limit to top 3 suggestions
    }
  }

  useEffect(() => {
    if (password) {
      setStrength(evaluatePassword(password))
    } else {
      setStrength({
        score: 0,
        level: 'Very Weak',
        color: 'bg-red-500',
        criteria: {
          length: false,
          lowercase: false,
          uppercase: false,
          numbers: false,
          symbols: false,
          noCommonPatterns: false
        },
        suggestions: []
      })
    }
  }, [password])

  const CriteriaItem = ({ met, children }: { met: boolean; children: React.ReactNode }) => (
    <div className="flex items-center gap-2 text-sm">
      {met ? (
        <CheckCircle className="h-4 w-4 text-green-500" />
      ) : (
        <XCircle className="h-4 w-4 text-red-500" />
      )}
      <span className={met ? "text-green-700" : "text-gray-600"}>{children}</span>
    </div>
  )

  return (
    <div className="max-w-2xl mx-auto p-6 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Password Strength Checker
          </CardTitle>
          <CardDescription>
            Enter a password to check its strength and get suggestions for improvement
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="pr-10"
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </Button>
            </div>
          </div>

          {password && (
            <>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Strength:</span>
                  <Badge 
                    variant={strength.level === 'Strong' ? 'default' : 'secondary'}
                    className={strength.level === 'Strong' ? 'bg-green-500 hover:bg-green-600' : ''}
                  >
                    {strength.level}
                  </Badge>
                </div>
                <div className="space-y-2">
                  <Progress value={strength.score} className="h-2" />
                  <div className="text-xs text-gray-500 text-right">
                    {strength.score}/100
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="text-sm font-medium">Requirements:</h3>
                <div className="grid gap-2">
                  <CriteriaItem met={strength.criteria.length}>
                    At least 8 characters long
                  </CriteriaItem>
                  <CriteriaItem met={strength.criteria.lowercase}>
                    Contains lowercase letters (a-z)
                  </CriteriaItem>
                  <CriteriaItem met={strength.criteria.uppercase}>
                    Contains uppercase letters (A-Z)
                  </CriteriaItem>
                  <CriteriaItem met={strength.criteria.numbers}>
                    Contains numbers (0-9)
                  </CriteriaItem>
                  <CriteriaItem met={strength.criteria.symbols}>
                    Contains symbols (!@#$%^&*)
                  </CriteriaItem>
                  <CriteriaItem met={strength.criteria.noCommonPatterns}>
                    Avoids common patterns
                  </CriteriaItem>
                </div>
              </div>

              {strength.suggestions.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-sm font-medium flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-yellow-500" />
                    Suggestions:
                  </h3>
                  <ul className="space-y-1">
                    {strength.suggestions.map((suggestion, index) => (
                      <li key={index} className="text-sm text-gray-600 flex items-start gap-2">
                        <span className="text-yellow-500 mt-0.5">•</span>
                        {suggestion}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Password Security Tips</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2 text-sm text-gray-600">
            <li className="flex items-start gap-2">
              <span className="text-blue-500 mt-0.5">•</span>
              Use a password manager to generate and store unique passwords
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-500 mt-0.5">•</span>
              Avoid using personal information like names, birthdays, or addresses
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-500 mt-0.5">•</span>
              Don't reuse passwords across different websites and applications
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-500 mt-0.5">•</span>
              Enable two-factor authentication whenever possible
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-500 mt-0.5">•</span>
              Consider using passphrases with random words for better memorability
            </li>
          </ul>
        </CardContent>
      </Card>
    </div>
  )
}
