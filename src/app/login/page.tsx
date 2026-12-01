
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import {
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  QrCode,
  Monitor,
  ChartNoAxesCombined,
  Store,
} from "lucide-react";

import { login } from "@/services/auth.service";
import "./login.css";

export default function LoginPage() {
  const router = useRouter();

  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [restaurantSlug, setRestaurantSlug] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setError("");

    if (!acceptedTerms) {
      setError(
        "Please agree to the Terms & Conditions and Privacy Policy."
      );
      return;
    }

    try {
      setLoading(true);

      await login({
        restaurantSlug:restaurantSlug.trim(),
        email: email.trim(),
        password,
      });

      router.replace("/dashboard");
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to sign in. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="login-page">
      <section className="login-visual">
        <div className="login-visual-content">
          <Link href="/" className="login-brand">
            <img
              src="/images/lobii-logo.png"
              alt="LOBII Restaurant Management System"
            />
          </Link>

          <div className="login-headline">
            <h1>
              <span>Smarter</span> Restaurant
              <br />
              Management
            </h1>

            <p className="login-tagline">
              Manage. Serve. Grow.
            </p>

            <p className="login-description">
              A smarter way to run your restaurant
              with QR ordering, POS and analytics.
            </p>
          </div>

          <div className="login-features">
            <div className="login-feature">
              <div className="login-feature-icon">
                <QrCode />
              </div>
              <span>QR Ordering</span>
            </div>

            <div className="login-feature">
              <div className="login-feature-icon">
                <Monitor />
              </div>
              <span>
                Restaurant
                <br />
                POS
              </span>
            </div>

            <div className="login-feature">
              <div className="login-feature-icon">
                <ChartNoAxesCombined />
              </div>
              <span>
                Sales &
                <br />
                Analytics
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="login-form-section">
        <div className="login-card">
          <Link href="/" className="login-card-brand">
            <img
              src="/images/lobii-logo.png"
              alt="LOBII"
            />
          </Link>

          <div className="login-card-heading">
            <h2>Welcome Back</h2>
            <p>
              Sign in to your LOBII restaurant account.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="login-form"
          >

            <div className="login-input-group">
  <Store className="login-input-icon" />

  <input
    type="text"
    name="restaurantSlug"
    placeholder="Restaurant identifier"
    autoComplete="organization"
    value={restaurantSlug}
    onChange={(event) =>
      setRestaurantSlug(event.target.value)
    }
    required
  />
</div>
            <div className="login-input-group">
              <Mail className="login-input-icon" />

              <input
                type="email"
                name="email"
                placeholder="Email address"
                autoComplete="email"
                value={email}
                onChange={(event) =>
                  setEmail(event.target.value)
                }
                required
              />
            </div>

            <div className="login-input-group">
              <LockKeyhole className="login-input-icon" />

              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Password"
                autoComplete="current-password"
                value={password}
                onChange={(event) =>
                  setPassword(event.target.value)
                }
                required
              />

              <button
                type="button"
                className="login-password-toggle"
                onClick={() =>
                  setShowPassword(!showPassword)
                }
                aria-label={
                  showPassword
                    ? "Hide password"
                    : "Show password"
                }
              >
                {showPassword ? <EyeOff /> : <Eye />}
              </button>
            </div>

            <div className="login-options">
              <label className="login-remember">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(event) =>
                    setRememberMe(event.target.checked)
                  }
                />
                <span>Remember me</span>
              </label>

              <Link href="/forgot-password">
                Forgot password?
              </Link>
            </div>

            <label className="login-terms">
              <input
                type="checkbox"
                checked={acceptedTerms}
                onChange={(event) =>
                  setAcceptedTerms(event.target.checked)
                }
                required
              />

              <span>
                I agree to the{" "}
                <Link href="/terms" target="_blank">
                  Terms &amp; Conditions
                </Link>{" "}
                and{" "}
                <Link href="/privacy" target="_blank">
                  Privacy Policy
                </Link>
                .
              </span>
            </label>

            {error && (
              <p className="login-error" role="alert">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="login-submit"
              disabled={loading}
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>

            <div className="login-divider">
              <span />
              <p>Or</p>
              <span />
            </div>

            <Link
              href="/register"
              className="login-restaurant-button"
            >
              <Store />
              <span>Continue as a Restaurant</span>
            </Link>

            <p className="login-register">
              Don&apos;t have an account?
              <Link href="/register">
                Create account
                <span className="login-register-arrow">
                  ›
                </span>
              </Link>
            </p>
          </form>
        </div>
      </section>
    </main>
  );
}
