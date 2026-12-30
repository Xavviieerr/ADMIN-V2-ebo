"use client";

import AdminBody from "./admin-body";
import AvatarNameSection from "./components/avatar-name";
import UserBody from "./user-body";
import ContributorBody from "./contributor-body";
import SingleAdminCTA from "./components/single-admin-cta";
import SingleContributorCTA from "./components/single-contributor-cta";
import SingleUserCTA from "./components/single-user-cta";
import { DeleteBtn } from "../components";
import { GoBackButton } from "@/features/shared";
import type { AdminData, UserData } from "../types";
import { getUserStatus } from "../utils/getUserStatus";
import ErrorWidget from "./components/error-widget";
import { useGetContributorByIdQuery } from "@/slice/requestSlice";
import RoleControl from "./components/role-control";

const SingleUserFeature = ({
  adminData,
  userData,
  contributorId,
  isContributorView,
}: {
  adminData: AdminData | null;
  userData: UserData | null;
  contributorId?: string;
  isContributorView?: boolean;
}) => {
  // The admin record can outlive a demotion, so the role decides which surface
  // to show. Only users with an admin record and an admin role get the admin
  // body (and its admin actions) — everyone else gets the user surface.
  const role = userData?.role ?? adminData?.user?.role;
  const isAdminView =
    Boolean(adminData) && (role === "admin" || role === "super_admin");
  const user =
    (isAdminView ? adminData?.user : userData ?? adminData?.user) ?? null;

  const { data: contributorData } = useGetContributorByIdQuery(
    { contributorId: contributorId || "" },
    { skip: !contributorId },
  );

  const contributor = contributorData?.data;

  if (!user) {
    return <ErrorWidget />;
  }

  return (
    <div className="min-h-screen min-w-0 overflow-x-clip p-4 md:p-6 text-white">
      <GoBackButton fallbackHref="/users" />

      <div className="dark-box rounded-xl px-6 py-6 md:px-8 md:py-8 mb-8">
        <div className="flex max-md:flex-col items-start justify-between gap-6">
          <AvatarNameSection
            user={user}
            adminData={isAdminView ? adminData : null}
          />

          <div className="flex flex-wrap gap-2 items-center max-md:justify-end max-md:w-full shrink-0">
            <RoleControl
              userId={user.id}
              role={user.role}
              userName={`${user.firstName ?? ""} ${user.lastName ?? ""}`.trim()}
            />

            {isAdminView ? (
              <SingleAdminCTA adminData={adminData} />
            ) : (
              <SingleUserCTA userData={userData} />
            )}

            <SingleContributorCTA
              userData={userData}
              contributor={contributor}
            />

            <DeleteBtn status={getUserStatus(user)} />
          </div>
        </div>
      </div>

      {isAdminView && adminData && <AdminBody adminData={adminData} />}

      {!isAdminView && userData && <UserBody userData={userData} contributor={contributor} />}

      {!isAdminView && userData && (
        <ContributorBody
          data={userData}
          contributor={contributor}
          isContributorView={isContributorView}
        />
      )}
    </div>
  );
};

export default SingleUserFeature;
