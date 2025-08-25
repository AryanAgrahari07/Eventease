import Link from "next/link";
import { Calendar, Mail, Twitter, Instagram, Facebook, Globe } from "lucide-react";
import { APP_NAME } from "@/lib/constants";
import { Button } from "@/components/ui/button";

export function Footer() {
  return (
    <footer className="border-t bg-gradient-to-b from-background to-gray-50">
      <div className="container px-4 sm:px-6 lg:px-8 py-12 md:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4 lg:gap-16">
          <div className="md:col-span-2">
            <Link href="/" className="flex items-center gap-2 group">
              <div className="w-10 h-10 rounded-md bg-primary flex items-center justify-center text-primary-foreground group-hover:scale-105 transition-transform">
                <Calendar className="h-6 w-6" />
              </div>
              <span className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary-700 to-primary-500">{APP_NAME}</span>
            </Link>
            <p className="mt-4 text-base text-muted-foreground leading-relaxed max-w-md">
              A comprehensive event management platform for creating, managing,
              and participating in events of all sizes. Make your next event memorable with {APP_NAME}.
            </p>
            <div className="mt-6 flex gap-4">
              <Button size="icon" variant="ghost" className="rounded-full h-9 w-9 hover:bg-primary-100/50 text-gray-600 hover:text-primary-600">
                <Twitter className="h-4 w-4" />
                <span className="sr-only">Twitter</span>
              </Button>
              <Button size="icon" variant="ghost" className="rounded-full h-9 w-9 hover:bg-primary-100/50 text-gray-600 hover:text-primary-600">
                <Instagram className="h-4 w-4" />
                <span className="sr-only">Instagram</span>
              </Button>
              <Button size="icon" variant="ghost" className="rounded-full h-9 w-9 hover:bg-primary-100/50 text-gray-600 hover:text-primary-600">
                <Facebook className="h-4 w-4" />
                <span className="sr-only">Facebook</span>
              </Button>
            </div>
          </div>
          <div>
            <h3 className="text-lg font-medium text-gray-900">Platform</h3>
            <ul className="mt-4 space-y-3">
              <li>
                <Link
                  href="/dashboard"
                  className="text-gray-600 hover:text-primary-600 transition-colors text-sm flex items-center gap-2 hover:translate-x-1 duration-200"
                >
                  <Calendar className="h-4 w-4" />
                  Dashboard
                </Link>
              </li>
              <li>
                <Link
                  href="/dashboard/events"
                  className="text-gray-600 hover:text-primary-600 transition-colors text-sm flex items-center gap-2 hover:translate-x-1 duration-200"
                >
                  <Calendar className="h-4 w-4" />
                  Events
                </Link>
              </li>
              <li>
                <Link
                  href="/dashboard/settings"
                  className="text-gray-600 hover:text-primary-600 transition-colors text-sm flex items-center gap-2 hover:translate-x-1 duration-200"
                >
                  <Calendar className="h-4 w-4" />
                  Settings
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="text-lg font-medium text-gray-900">Company</h3>
            <ul className="mt-4 space-y-3">
              <li>
                <Link
                  href="/about"
                  className="text-gray-600 hover:text-primary-600 transition-colors text-sm flex items-center gap-2 hover:translate-x-1 duration-200"
                >
                  <Globe className="h-4 w-4" />
                  About
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy"
                  className="text-gray-600 hover:text-primary-600 transition-colors text-sm flex items-center gap-2 hover:translate-x-1 duration-200"
                >
                  <Globe className="h-4 w-4" />
                  Privacy
                </Link>
              </li>
              <li>
                <Link
                  href="/terms"
                  className="text-gray-600 hover:text-primary-600 transition-colors text-sm flex items-center gap-2 hover:translate-x-1 duration-200"
                >
                  <Globe className="h-4 w-4" />
                  Terms
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="text-gray-600 hover:text-primary-600 transition-colors text-sm flex items-center gap-2 hover:translate-x-1 duration-200"
                >
                  <Mail className="h-4 w-4" />
                  Contact
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="mt-12 border-t pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-sm text-gray-500">© {new Date().getFullYear()} {APP_NAME}. All rights reserved.</p>
          <div className="flex gap-6">
            <Link href="/privacy" className="text-sm text-gray-500 hover:text-primary-600 transition-colors">Privacy</Link>
            <Link href="/terms" className="text-sm text-gray-500 hover:text-primary-600 transition-colors">Terms</Link>
            <Link href="/cookies" className="text-sm text-gray-500 hover:text-primary-600 transition-colors">Cookies</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
