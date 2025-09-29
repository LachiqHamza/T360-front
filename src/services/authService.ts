// services/authService.ts
export type UserRole = 'SUPERVISEUR' | 'ENQUETEUR';

export interface LoginResponse {
  token: string;
  role: UserRole;
}

export interface LoginResult {
  success: boolean;
  role?: UserRole;
  token?: string;
  username?: string;
  error?: string;
}

class AuthService {
  private token: string | null = null;
  private role: UserRole | null = null;
  private username: string | null = null;
  private readonly API_URL = 'http://localhost:8070/auth';

  constructor() {
    this.token = localStorage.getItem('jwtToken');
    this.role = localStorage.getItem('userRole') as UserRole;
    this.username = localStorage.getItem('username');
  }

  async getUsernames(): Promise<string[]> {
    try {
      const response = await fetch(`${this.API_URL}/usernames`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        mode: 'cors',
        credentials: 'include', 
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log('Fetched usernames:', data);
      return data;
    } catch (error) {
      console.error('Error fetching usernames:', error);
      
      // For development, return sample data when backend is not available
      if (error instanceof TypeError) {
        console.warn('CORS/Network error. Using sample usernames for development.');
        return [
          "[T0160_SG_PRO] Afaf EL KHOUFAIRI",
          "[T0160_SG_PRO] Augris Franck",
          "[T0160_SG_PRO] Mohammed EL FOUIRI",
          "[T0160_SG_PRO] Othmane Lakhal",
          "[T0160_SG_PRO] Sarita Carpin",
          "[T0160_SG_PRO] TAOUFIQ BENJAROUD",
          "[T0160_SG_PRO] Wadie GOURARI",
          "[T0160_SG_PRO] ZINEB BENTALEB",
          "Afaf EL KHOUFAIRI",
          "ALi MABROUK",
          "Anouar",
          "Anouar HARIT ",
          "BENNANI FAROUK 3",
          "Chris AXEL FORTUNAT",
          "Chris AXEL FORTUNAT1",
          "ENQ ILYASSE",
          "ENQ ilyasse ABOUELAALA",
          "ENQ TEST",
          "FAROUK Agent",
          "Farouk BENNANI SUP 2",
          "Fati ZIDANE",
          "Fati Zidane old",
          "Hicham Ighzi old",
          "Hicham LGHZI",
          "Ilyasse ABOUELAALA",
          "Jade Fanj",
          "Kaghat",
          "Mohammed EL FOUIRI",
          "N1 Nabil",
          "Nabil N",
          "Nia NIA 1",
          "OLD",
          "OLD 1",
          "Othmane Lakhal OLD",
          "Roger",
          "Salma SABBAR",
          "Salma Sabbar old",
          "Sarita Carpin",
          "Solene CADO",
          "Solene Cado old",
          "Stephanie St old",
          "TAOUFIQ BENJAROUD",
          "Wadie GOURARI",
          "Youssef Bouhrouch",
          "Youssef KABIR",
          "Zahra Jenane",
          "Zakariae",
          "ZINEB BENTALEB"
        ];
      }
      
      throw new Error('Unable to fetch usernames');
    }
  }

  async login(username: string, password: string): Promise<LoginResult> {
    try {
      const response = await fetch(`${this.API_URL}/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({ username, password }),
        mode: 'cors',
        credentials: 'include',
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Login API error:', errorText);
        throw new Error('Login failed - Invalid credentials');
      }

      const data: LoginResponse = await response.json();
      
      if (!data.token) {
        throw new Error('Invalid response from server');
      }

      this.storeAuthData(data.token, data.role, username);
      
      return {
        success: true,
        role: data.role,
        token: data.token,
        username
      };
    } catch (error) {
      console.error('Login error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Login failed'
      };
    }
  }

  private storeAuthData(token: string, role: UserRole, username: string): void {
    this.token = token;
    this.role = role;
    this.username = username;
    
    localStorage.setItem('jwtToken', token);
    localStorage.setItem('userRole', role);
    localStorage.setItem('username', username);
  }

  async logout(): Promise<void> {
    if (this.token) {
      try {
        await fetch(`${this.API_URL}/logout`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${this.token}`,
            'Accept': 'application/json',
          },
          mode: 'cors',
          credentials: 'include',
        });
      } catch {
        console.warn('Logout request failed, clearing local session anyway.');
      }
    }

    this.clearAuthData();
  }

  private clearAuthData(): void {
    this.token = null;
    this.role = null;
    this.username = null;
    
    localStorage.removeItem('jwtToken');
    localStorage.removeItem('userRole');
    localStorage.removeItem('username');
  }

  isAuthenticated(): boolean {
    return !!this.token;
  }

  getToken(): string | null {
    return this.token;
  }

  getRole(): UserRole | null {
    return this.role;
  }

  getUsername(): string | null {
    return this.username;
  }

  hasRole(role: UserRole): boolean {
    return this.role === role;
  }

  async validateToken(): Promise<boolean> {
    if (!this.token) return false;

    try {
      const response = await fetch(`${this.API_URL}/validate`, {
        headers: {
          'Authorization': `Bearer ${this.token}`,
          'Accept': 'application/json',
        },
        mode: 'cors',
        credentials: 'include',
      });
      return response.ok;
    } catch {
      return false;
    }
  }
}

export const authService = new AuthService();

export default authService;