"use client";

// import { Plus } from "lucide-react";
import React from "react";
import { useState } from "react";
import { LocaleWrapper, PermissionGate } from "@/features/shared";
// import { usePermissions } from "@/hooks/usePermissions";
import InviteAdmin from "./invite-admin";
// import CreateAdmin from "./create-admin";

const AddUserBtn = () => {
  const [inviteUser, setInviteUser] = useState(false);
  // const [createAdmin, setCreateAdmin] = useState(false);
  // const { isSuperAdmin } = usePermissions();

  return (
    <div className="flex items-center gap-2">
      {/* Add admin button temporarily disabled.
      {isSuperAdmin && (
        <>
          <CreateAdmin show={createAdmin} setShow={setCreateAdmin} />

          <button
            onClick={() => setCreateAdmin(!createAdmin)}
            className="primary-btn flex items-center gap-2 font-medium"
          >
            <Plus />
            <span>
              <LocaleWrapper item="common.addAdmin" />
            </span>
          </button>
        </>
      )}
      */}

      <PermissionGate permission="create_user">
        <InviteAdmin show={inviteUser} setShow={setInviteUser} />

        <button
          onClick={() => setInviteUser(!inviteUser)}
          className="secondary-btn font-medium"
        >
          <span>
            <LocaleWrapper item="common.inviteUser" />
          </span>
        </button>
      </PermissionGate>
    </div>
  );
};

export default AddUserBtn;
