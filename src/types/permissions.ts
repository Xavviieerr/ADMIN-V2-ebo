// Permission type for individual permission items
export interface Permission {
    id: string;
    name: string;
    description: string | null;
    createdAt: string;
    updatedAt: string;
  }
  
  // Full API response type
  export interface PermissionsResponse {
    data: Permission[];
    message: string;
  }
  
  // Single admin permission response
  export interface SinglePermissionResponse {
    data: Record<string, boolean>;
    message: string;    
  }

  // Permission request types
  export interface SetPermissionRequest {
    permissions: Record<string, boolean>;
    userId?: string; // Optional for PATCH requests
    method?: 'POST' | 'PATCH';
  }

  // Permission mapping for UI
  export interface PermissionMapping {
    [key: string]: {
      category: string;
      title: string;
      description: string;
      /** Optional i18n keys; when present the permissions UI prefers them. */
      titleKey?: string;
      descriptionKey?: string;
    };
  }

  // Shared permission identifiers for newer admin features. Keep these in one
  // place so navigation, route guards, actions and the permissions map agree.
  export const EXPRESSION_PERMISSIONS = {
    view: "view_expression",
    create: "create_expression",
    edit: "edit_expression",
    delete: "delete_expression",
    moderate: "moderate_expression",
  } as const;

  export const EXPRESSION_THEME_PERMISSIONS = {
    view: "view_expression_theme",
    create: "create_expression_theme",
    edit: "edit_expression_theme",
    delete: "delete_expression_theme",
  } as const;

  export const CLASS_PERMISSIONS = {
    view: "view_class",
    edit: "edit_class",
  } as const;

  export const DONATION_PERMISSIONS = {
    view: "view_donation",
    create: "create_donation",
    edit: "edit_donation",
    delete: "delete_donation",
  } as const;

  export const SETTINGS_PERMISSIONS = {
    view: "view_settings",
  } as const;

  // Permission mapping configuration
  export const PERMISSION_MAPPING: PermissionMapping = {
    // Dictionary permissions
    'add_word': {
      category: 'dictionary',
      title: 'Add Words',
      description: 'Can add new words to the dictionary'
    },
    'view_word': {
      category: 'dictionary',
      title: 'View Dictionary',
      description: 'Can view dictionary entries and search words'
    },
    'edit_word': {
      category: 'dictionary',
      title: 'Edit Words',
      description: 'Can modify existing dictionary entries: add sense, delete sense, add translation, delete translation, update sense, update translation'
    },
    'delete_word': {
      category: 'dictionary',
      title: 'Delete Words',
      description: 'Can remove words from the dictionary'
    },
    'moderate_word': {
      category: 'dictionary',
      title: 'Moderate Words',
      description: 'Can approve, reject, and set words to review status'
    },
    'add_media': {
      category: 'dictionary',
      title: 'Add Media',
      description: 'Can upload audio and images for senses and translations'
    },
    'delete_media': {
      category: 'dictionary',
      title: 'Delete Media',
      description: 'Can remove audio and images from senses and translations'
    },
    
    // User management permissions
    'create_user': {
      category: 'user',
      title: 'Add Users',
      description: 'Can create new user accounts'
    },
    'view_user': {
      category: 'user',
      title: 'View Users',
      description: 'Can view user profiles and information'
    },
    'edit_user': {
      category: 'user',
      title: 'Edit Users',
      description: 'Can modify user information and settings'
    },
    'delete_user': {
      category: 'user',
      title: 'Delete Users',
      description: 'Can remove user accounts'
    },
    
    // Province management permissions
    'create_province': {
      category: 'province',
      title: 'Add Provinces',
      description: 'Can create new provinces and towns'
    },
    'view_province': {
      category: 'province',
      title: 'View Provinces',
      description: 'Can view province and town information'
    },
    'edit_province': {
      category: 'province',
      title: 'Edit Provinces',
      description: 'Can modify province and town details'
    },
    'delete_province': {
      category: 'province',
      title: 'Delete Provinces',
      description: 'Can remove provinces and towns'
    },

    // Place management permissions
    'create_place': {
      category: 'place',
      title: 'Add Places',
      description: 'Can create new guonopedia places'
    },
    'view_place': {
      category: 'place',
      title: 'View Places',
      description: 'Can view guonopedia place information'
    },
    'edit_place': {
      category: 'place',
      title: 'Edit Places',
      description: 'Can modify guonopedia place details'
    },
    'delete_place': {
      category: 'place',
      title: 'Delete Places',
      description: 'Can remove guonopedia places'
    },
    'moderate_place': {
      category: 'place',
      title: 'Moderate Places',
      description: 'Can approve and reject guonopedia places'
    },
    // Figure management permissions
    'create_figure': {
      category: 'figure',
      title: 'Add Figures',
      description: 'Can create new guonopedia figures'
    },
    'view_figure': {
      category: 'figure',
      title: 'View Figures',
      description: 'Can view guonopedia figure information'
    },
    'edit_figure': {
      category: 'figure',
      title: 'Edit Figures',
      description: 'Can modify guonopedia figure details'
    },
    'delete_figure': {
      category: 'figure',
      title: 'Delete Figures',
      description: 'Can remove guonopedia figures'
    },
    'moderate_figure': {
      category: 'figure',
      title: 'Moderate Figures',
      description: 'Can approve and reject guonopedia figures'
    },
    // Town management permissions
    'create_town': {
      category: 'town',
      title: 'Add Towns',
      description: 'Can create new towns'
    },
    'view_town': {
      category: 'town',
      title: 'View Towns',
      description: 'Can view town information'
    },
    'edit_town': {
      category: 'town',
      title: 'Edit Towns',
      description: 'Can modify town details'
    },
    'delete_town': {
      category: 'town',
      title: 'Delete Towns',
      description: 'Can remove towns'
    },
    // Admin management permissions
    'create_admin': {
      category: 'admin',
      title: 'Add Admins',
      description: 'Can create new admin accounts'
    },
    // Name management permissions
    'create_name': {
      category: 'name',
      title: 'Add Names',
      description: 'Can create new guonopedia names'
    },
    'view_name': {
      category: 'name',
      title: 'View Names',
      description: 'Can view guonopedia name information'
    },
    'edit_name': {
      category: 'name',
      title: 'Edit Names',
      description: 'Can modify guonopedia name details'
    },
    'delete_name': {
      category: 'name',
      title: 'Delete Names',
      description: 'Can remove guonopedia names'
    },
    'moderate_name': {
      category: 'name',
      title: 'Moderate Names',
      description: 'Can approve and reject guonopedia names'
    },
    // Customs & Traditions management permissions
    'create_custom': {
      category: 'custom',
      title: 'Add Customs & Traditions',
      description: 'Can create new customs and traditions entries'
    },
    'view_custom': {
      category: 'custom',
      title: 'View Customs & Traditions',
      description: 'Can view customs and traditions entries'
    },
    'edit_custom': {
      category: 'custom',
      title: 'Edit Customs & Traditions',
      description: 'Can modify customs and traditions entries'
    },
    'delete_custom': {
      category: 'custom',
      title: 'Delete Customs & Traditions',
      description: 'Can remove customs and traditions entries'
    },
    'moderate_custom': {
      category: 'custom',
      title: 'Moderate Customs & Traditions',
      description: 'Can approve and reject customs and traditions entries'
    },

    // Folktale management permissions
    'create_folktale': {
      category: 'folktale',
      title: 'Add Folktales',
      description: 'Can create new folktales and their nested illustrations, characters and glossary terms'
    },
    'view_folktale': {
      category: 'folktale',
      title: 'View Folktales',
      description: 'Can view folktales and their drafts in the admin dashboard'
    },
    'edit_folktale': {
      category: 'folktale',
      title: 'Edit Folktales',
      description: 'Can modify folktale details, story text, illustrations, characters and glossary terms'
    },
    'delete_folktale': {
      category: 'folktale',
      title: 'Delete Folktales',
      description: 'Can permanently remove folktales and all of their nested content'
    },
    'moderate_folktale': {
      category: 'folktale',
      title: 'Moderate Folktales',
      description: 'Can approve, reject, archive and restore folktales'
    },

    // Community moderation permissions
    'view_community': {
      category: 'community',
      title: 'View Community',
      description: 'Can view flagged community posts and reports',
      titleKey: 'community.permissions.viewTitle',
      descriptionKey: 'community.permissions.viewDescription'
    },
    'moderate_community': {
      category: 'community',
      title: 'Moderate Community',
      description: 'Can review, approve, dismiss, warn, or remove flagged community posts',
      titleKey: 'community.permissions.moderateTitle',
      descriptionKey: 'community.permissions.moderateDescription'
    },

    // Expressions management permissions
    'create_expression': {
      category: 'expression',
      title: 'Create Expressions',
      description: 'Can create new proverbs, idioms, sayings and riddles'
    },
    'view_expression': {
      category: 'expression',
      title: 'View Expressions',
      description: 'Can view expressions and expression details in the admin dashboard'
    },
    'edit_expression': {
      category: 'expression',
      title: 'Edit Expressions',
      description: 'Can update expression details and add or remove related expressions'
    },
    'delete_expression': {
      category: 'expression',
      title: 'Delete Expressions',
      description: 'Can permanently remove expressions'
    },
    'moderate_expression': {
      category: 'expression',
      title: 'Moderate Expressions',
      description: 'Can approve, reject, archive and restore expressions'
    },

    // Expression theme management permissions
    'create_expression_theme': {
      category: 'expression_theme',
      title: 'Create Expression Themes',
      description: 'Can create new themes for grouping expressions'
    },
    'view_expression_theme': {
      category: 'expression_theme',
      title: 'View Expression Themes',
      description: 'Can view expression themes and their translations'
    },
    'edit_expression_theme': {
      category: 'expression_theme',
      title: 'Edit Expression Themes',
      description: 'Can update themes, assign themes to expressions and manage theme translations'
    },
    'delete_expression_theme': {
      category: 'expression_theme',
      title: 'Delete Expression Themes',
      description: 'Can permanently remove expression themes'
    },

    // Classes management permissions
    'view_class': {
      category: 'class',
      title: 'View Classes',
      description: 'Can view class applications and their details'
    },
    'edit_class': {
      category: 'class',
      title: 'Edit Classes',
      description: 'Can update class application status, assigned coach and internal notes'
    },

    // Donations management permissions
    'view_donation': {
      category: 'donation',
      title: 'View Donations',
      description: 'Can view donation channels in Settings'
    },
    'create_donation': {
      category: 'donation',
      title: 'Create Donations',
      description: 'Can add new donation channels'
    },
    'edit_donation': {
      category: 'donation',
      title: 'Edit Donations',
      description: 'Can update donation channels and activate or deactivate them'
    },
    'delete_donation': {
      category: 'donation',
      title: 'Delete Donations',
      description: 'Can permanently remove donation channels'
    },

    // Settings access permissions
    'view_settings': {
      category: 'settings',
      title: 'View Settings',
      description: 'Can access the Settings page and its sections'
    }
  };

  // Helper function to convert API permission name to UI format
  export const convertPermissionName = (apiName: string): string => {
    return apiName.replace(/_/g, '-');
  };

  // Helper function to convert UI permission name to API format
  export const convertToApiName = (uiName: string): string => {
    return uiName.replace(/-/g, '_');
  };