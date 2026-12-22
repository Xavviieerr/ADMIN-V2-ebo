'use client'

import { useGetAllAdminPermissionsQuery } from '@/slice/requestSlice';
import { PERMISSION_MAPPING, convertToApiName } from '@/types/permissions';
import { ADMIN_PERMISSION_CATEGORIES } from '@/features/users/constants';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { Settings } from 'lucide-react';
import { usePermissions } from '@/hooks/usePermissions';
import { useRouter } from 'next/navigation';

const CATEGORY_TITLES: Record<string, string> = {
  user: 'User Management',
  province: 'Province Management',
  dictionary: 'Dictionary Management',
  town: 'Town Management',
  place: 'Place Management',
  figure: 'Figure Management',
  name: 'Name Management',
  custom: 'Customs & Traditions Management',
  folktale: 'Folktales Management',
  community: 'Community Management',
  expression: 'Expressions Management',
  expression_theme: 'Expression Themes Management',
  class: 'Classes Management',
  donation: 'Donations Management',
  settings: 'Settings Management',
  admin: 'Admin Management',
};

export default function PermissionsPage() {
  const { data: allPermissions, isLoading } = useGetAllAdminPermissionsQuery();
  const { isSuperAdmin } = usePermissions();
  const router = useRouter();

  // Redirect if not super admin
  if (!isSuperAdmin) {
    router.push('/home');
    return null;
  }

  const availableNames = new Set(
    (allPermissions?.data ?? []).map((permission) => permission.name),
  );

  // Only surface permissions the backend actually exposes so new mapping
  // entries appear automatically once the backend adds them.
  const getPermissionsByCategory = (category: string) => {
    if (!allPermissions?.data) return [];

    return Object.entries(PERMISSION_MAPPING)
      .filter(
        ([uiName, mapping]) =>
          mapping.category === category &&
          availableNames.has(convertToApiName(uiName)),
      )
      .map(([uiName, mapping]) => ({
        uiName,
        mapping,
      }));
  };

  if (isLoading) {
    return (
      <div className="min-h-screen p-4 md:p-6 bg-[#18191f] flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen p-3 sm:p-4 md:p-6 lg:p-8 bg-[#18191f] text-white">
      {/* Header */}
      <div className="mb-6 sm:mb-8 mt-4 sm:mt-5">
        <div className="flex items-center gap-4 mb-2">
          <Settings className="h-6 w-6 sm:h-8 sm:w-8 text-foreground" />
          <h1 className="text-xl sm:text-2xl font-semibold text-white">All Permissions</h1>
        </div>
        <p className="text-sm sm:text-base text-gray-400 mt-2">
          View all available permissions and their descriptions
        </p>
      </div>

      {/* Permissions Section — one card per category. Empty categories
          render nothing so the grid never shows hollow cards. */}
      <div className="space-y-6 sm:space-y-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {ADMIN_PERMISSION_CATEGORIES.map((category) => ({
          key: category.key,
          title: CATEGORY_TITLES[category.key] ?? category.key,
        })).map((category) => {
          const items = getPermissionsByCategory(category.key);
          if (items.length === 0) return null;
          return (
            <div
              key={category.key}
              className="bg-[#1E1E1E] rounded-lg sm:rounded-xl p-4 sm:p-6 border border-white/10"
            >
              <div className="mb-4 sm:mb-6">
                <h3 className="text-base sm:text-lg font-semibold text-white">
                  {category.title}
                </h3>
              </div>
              <div className="space-y-3 sm:space-y-4 max-h-[440px] overflow-y-auto custom-scrollbar pr-1">
                {items.map((permission) => (
                  <div
                    key={permission.uiName}
                    className="p-3 sm:p-4 bg-[#2a2a2a] rounded-lg border border-white/10"
                  >
                    <h4 className="text-sm sm:text-base text-white font-medium mb-1 sm:mb-2">
                      {permission.mapping.title}
                    </h4>
                    <p className="text-xs sm:text-sm text-gray-400">
                      {permission.mapping.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

