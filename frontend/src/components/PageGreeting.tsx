"use client";

import { useEffect, useState } from "react";
import { getUserName } from "@/lib/auth";

export default function PageGreeting() {
  const [userName, setUserName] = useState("");

  useEffect(() => {
    setUserName(getUserName());
  }, []);

  return (
    <p className="text-sm text-gray-500">
      Hey, <span className="text-blue-600 font-medium">{userName}!</span>
    </p>
  );
}