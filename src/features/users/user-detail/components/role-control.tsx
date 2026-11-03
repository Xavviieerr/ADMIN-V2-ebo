"use client";

import React, { useCallback, useState } from "react";
import { Loader } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import ModalLayout from "@/features/shared/modal-layout";
import { usePermissions } from "@/hooks/usePermissions";
import { useUpdateUserRoleMutation } from "@/slice/requestSlice";
import { getErrorMessage } from "@/utils/errorHandler";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { USER_ROLES, type UserRole } from "@/types/userTypes";

const ROLE_OPTIONS: Array<{
  value: UserRole;
  labelKey: string;
  fallback: string;
}> = [
  { value: "user", labelKey: "common.user", fallback: "User" },
  {
    value: "contributor",
    labelKey: "common.contributor",
    fallback: "Contributor",
  },
  { value: "moderator", labelKey: "common.moderator", fallback: "Moderator" },
  { value: "admin", labelKey: "common.admin", fallback: "Admin" },
  {
    value: "super_admin",
    labelKey: "common.superAdmin",
    fallback: "Super Admin",
  },
];

function normalizeRole(role: string | null | undefined): UserRole {
  return USER_ROLES.includes(role as UserRole) ? (role as UserRole) : "user";
}

const RoleControl = ({
  userId,
  role,
  userName,
}: {
  userId: string;
  role: string;
  userName?: string;
}) => {
  const router = useRouter();
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const { currentUser, isSuperAdmin } = usePermissions();
  const [open, setOpen] = useState(false);
  const [nextRole, setNextRole] = useState<UserRole>(() =>
    normalizeRole(role),
  );
  const [updateUserRole, { isLoading }] = useUpdateUserRoleMutation();

  const currentRole = normalizeRole(role);
  const isSelf = currentUser?.id === userId;

  const close = useCallback(() => {
    if (!isLoading) setOpen(false);
  }, [isLoading]);

  if (!isSuperAdmin || isSelf) return null;

  const roleLabel = (value: UserRole) => {
    const option =
      ROLE_OPTIONS.find((item) => item.value === value) ?? ROLE_OPTIONS[0];
    return t(option.labelKey, option.fallback);
  };

  const openModal = () => {
    setNextRole(currentRole);
    setOpen(true);
  };

  const handleUpdate = async () => {
    if (nextRole === currentRole) {
      setOpen(false);
      return;
    }

    try {
      await updateUserRole({ id: userId, role: nextRole }).unwrap();
      toast.success(t("common.roleUpdated", "Role updated successfully"));
      setOpen(false);
      router.refresh();
    } catch (error) {
      toast.error(
        getErrorMessage(
          error,
          t("common.roleUpdateFailed", "Failed to update role"),
        ),
      );
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={openModal}
        className="secondary-btn font-medium"
      >
        {t("common.changeRole", "Change role")}
      </button>

      {open && (
        <ModalLayout size="xl" onClose={close}>
          <h2 className="text-xl font-semibold">
            {t("common.changeRole", "Change role")}
          </h2>
          {userName ? <p className="text-sm text-gray-400">{userName}</p> : null}

          <div className="mt-4 flex w-full flex-col gap-1 text-sm">
            <span className="text-gray-400">
              {t("common.currentRole", "Current role")}
            </span>
            <span className="font-medium text-white">
              {roleLabel(currentRole)}
            </span>
          </div>

          <div className="mt-4 flex w-full flex-col gap-2">
            <label htmlFor="role-update-select">
              {t("common.newRole", "New role")}
            </label>
            <select
              id="role-update-select"
              value={nextRole}
              onChange={(event) =>
                setNextRole(normalizeRole(event.target.value))
              }
              className="input h-12"
              disabled={isLoading}
            >
              {ROLE_OPTIONS.map((option) => (
                <option
                  key={option.value}
                  value={option.value}
                  className="text-white bg-secondary-bg"
                >
                  {t(option.labelKey, option.fallback)}
                </option>
              ))}
            </select>
          </div>

          <p className="mt-3 text-sm text-gray-400">
            {t(
              "common.roleChangeHint",
              "Changing a role changes what this user can access.",
            )}
          </p>

          {nextRole === "super_admin" && (
            <p className="mt-2 text-sm text-amber-300">
              {t(
                "common.superAdminRoleWarning",
                "Super admins can manage everything, including other admins.",
              )}
            </p>
          )}

          <div className="mt-6 flex w-full gap-3 font-medium">
            <button
              type="button"
              onClick={close}
              disabled={isLoading}
              className="secondary-btn w-full"
            >
              {t("common.cancel", "Cancel")}
            </button>
            <button
              type="button"
              onClick={handleUpdate}
              disabled={isLoading || nextRole === currentRole}
              className="primary-btn flex w-full justify-center disabled:opacity-50"
            >
              {isLoading ? (
                <Loader className="animate-spin" />
              ) : (
                t("common.updateRole", "Update role")
              )}
            </button>
          </div>
        </ModalLayout>
      )}
    </>
  );
};

export default RoleControl;
