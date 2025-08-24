// components/Footer.tsx
import { Github, Twitter, Mail, Instagram } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-purple-50 text-white-300 py-5">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="text-center md:text-left">
          <h3 className="text-xl font-semibold text-purple-700">Vibhaajan</h3>
          <p className="text-sm text-white-700">
            © {new Date().getFullYear()} Vibjaajan. All rights reserved.
          </p>
        </div>

        <div className="flex space-x-6 text">
          <a href="/about" className="hover:text-purple-700">
            About
          </a>
          <a href="/privacy" className="hover:text-purple-700">
            Privacy
          </a>
          <a href="/contact" className="hover:text-purple-700">
            Contact
          </a>
        </div>


        <div className="flex space-x-5">
          <a
            href="https://github.com/AshikaSth"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-purple-700"
          >
            <Github className="h-7 w-7" />
          </a>
          <a
            href="https://instagram.com/sthashika"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-purple-700"
          >
            <Instagram className="h-7 w-7" />
          </a>
          <a href="ashikashrestha355@gmail.com" className="hover:text-purple-700">
            <Mail className="h-7 w-7" />
          </a>
        </div>
      </div>
    </footer>
  );
}
