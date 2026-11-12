"use client";

import type { UserData, Contributor } from "../types";
import React from "react";
import UserProfile from "./components/user-profile";

const ContributorBody = ({
  data,
  contributor,
  isContributorView,
}: {
  data: UserData;
  contributor?: Contributor;
  isContributorView?: boolean;
}) => {
  if (!isContributorView) return null;

  return (
    <div className="w-full pb-20">
      <UserProfile userData={data} contributor={contributor} />
    </div>
  );
};

export default ContributorBody;
