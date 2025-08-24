export interface LoginDialogProps {
  onLoginSuccess: (userData: any) => void;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

export interface LogoutDialogProps {
  onLogoutSuccess: () => void;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

export interface RegisterDialogProps {
  onRegisterSuccess: () => void;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

export interface UserData {
  id?: string;
  email: string;
  username: string;
  first_name: string;
  last_name: string;
  phone_number: string;
  avatar_url: string;
  date_joined: string;
  updated_at: string;
}


