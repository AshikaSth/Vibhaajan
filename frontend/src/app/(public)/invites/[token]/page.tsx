
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { acceptInvite } from "@/utils/api/invite";
import { getUser } from "@/utils/api/auth";
import { AxiosError } from "axios";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { AuthButtons } from "@/components/AuthButtons";

import dynamic from "next/dynamic";
const InvitePage = dynamic(() => Promise.resolve(InvitePageComponent), {
  ssr: false,
});

interface InviteResponse {
  detail: string;
}

function InvitePageComponent() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = params?.token as string;

  const [status, setStatus] = useState<
    "loading" | "pending" | "success" | "error" | "login_required"
  >("loading");
  const [message, setMessage] = useState("Loading...");
  const [groupName, setGroupName] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);

  const checkAuth = async () => {
    try {
      const user = await getUser();
      if (user) {
        setIsAuthenticated(true);
        return true;
      } else {
        setIsAuthenticated(false);
        return false;
      }
    } catch {
      setIsAuthenticated(false);
      return false;
    }
  };

  const handleAcceptInvite = async () => {
    if (!token) {
      setStatus("error");
      setMessage("Invitation token not provided.");
      return;
    }

    setStatus("pending");
    setMessage("Processing your invitation...");

    try {
      const response = await acceptInvite(token);
      setStatus("success");
      setMessage(response.detail);

      if (response.detail.includes("joined the group")) {
        const match = response.detail.match(/'([^']*)'/);
        if (match && match[1]) {
          setGroupName(match[1]);
        }
      }
    } catch (err: any) {
      if (err instanceof AxiosError) {
        const responseData = err.response?.data as InviteResponse;
        if (err.response?.status === 401) {
          setStatus("login_required");
          setMessage(responseData.detail || "You must be logged in to accept this invitation.");
        } else {
          setStatus("error");
          setMessage(responseData.detail || "An unexpected error occurred.");
        }
      } else {
        setStatus("error");
        setMessage("An unexpected error occurred.");
      }
    }
  };

  const justLoggedIn = searchParams.get('just_logged_in') === 'true';

  useEffect(() => {
    const initialize = async () => {
      const isAuth = await checkAuth();
      
      if (isAuth && token) {
        handleAcceptInvite();
      } else if (!isAuth) {
        setStatus("login_required");
        setMessage("You must be logged in to accept this invitation.");
      }
    };
    initialize();
  }, [token, justLoggedIn]); 
  if (status === "loading") {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-gray-100">
        <h1 className="text-2xl font-bold">{message}</h1>
      </div>
    );
  }

  if (status === "pending") {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-gray-100">
        <h1 className="text-2xl font-bold">{message}</h1>
      </div>
    );
  }

  if (status === "success") {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-green-500 text-white p-6 rounded-lg shadow-lg text-center">
        <h1 className="text-3xl font-bold mb-4">Success!</h1>
        <p className="text-lg mb-6">{message}</p>
        <Link href="/dashboard/groups" passHref>
          <Button className="bg-white text-green-500 font-bold px-6 py-3 rounded-full shadow-md hover:bg-gray-100">
            Go to Groups
          </Button>
        </Link>
      </div>
    );
  }

  if (status === "login_required") {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-yellow-100 p-6 rounded-lg shadow-lg text-center">
        <h1 className="text-2xl font-bold mb-4">Authentication Required</h1>
        <p className="text-lg mb-4">{message}</p>
        <div className="flex space-x-4">
          <AuthButtons />
        </div>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-red-500 text-white p-6 rounded-lg shadow-lg text-center">
        <h1 className="text-3xl font-bold mb-4">Error</h1>
        <p className="text-lg mb-6">{message}</p>
        <Link href="/" passHref>
          <Button className="bg-white text-red-500 font-bold px-6 py-3 rounded-full shadow-md hover:bg-gray-100">
            Return to Home
          </Button>
        </Link>
      </div>
    );
  }

  return null;
}

export default InvitePage;