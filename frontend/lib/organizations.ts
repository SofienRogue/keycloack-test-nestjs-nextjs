import { getSession, signIn } from 'next-auth/react';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

class OrganizationsApi {
    private async getAuthHeaders() {
        const session = await getSession();

        if (!session?.user.accessToken) {
            await signIn('keycloak');
            throw new Error('Authentication required');
        }

        return {
            'Authorization': `Bearer ${session.user.accessToken}`,
            'Content-Type': 'application/json',
            'x-realm': 'master',
            'x-client': 'nestjs-backend',
        };
    }

    private async handleResponse(response: Response) {
        if (!response.ok) {
            if (response.status === 401) {
                await signIn('keycloak');
            }
            throw new Error(`API Error: ${response.status} ${response.statusText}`);
        }
        return response.json();
    }

    async createOrganization(name: string, description: string) {
        const token = await this.getAuthHeaders();
        console.log("Create data", token.Authorization, name, description);
        const response = await fetch(`${API_BASE_URL}/organizations`, {
            method: 'POST',
            headers: token,
            body: JSON.stringify({ name, description }),
        });
        console.log("qaxsw", response);
        return this.handleResponse(response);
    }

    async joinOrganization(orgId: string, role: string = 'member') {
        const response = await fetch(`${API_BASE_URL}/organizations/join`, {
            method: 'POST',
            headers: await this.getAuthHeaders(),
            body: JSON.stringify({ orgId, role }),
        });

        return this.handleResponse(response);
    }

    async getMyOrganizations() {
        const response = await fetch(`${API_BASE_URL}/organizations/my`, {
            headers: await this.getAuthHeaders(),
        });

        return this.handleResponse(response);
    }

    async getOrganizationDetails(orgId: string) {
        const response = await fetch(`${API_BASE_URL}/organizations/${orgId}`, {
            headers: await this.getAuthHeaders(),
        });

        return this.handleResponse(response);
    }

    async leaveOrganization(orgId: string) {
        const response = await fetch(`${API_BASE_URL}/organizations/${orgId}/leave`, {
            method: 'DELETE',
            headers: await this.getAuthHeaders(),
        });

        return this.handleResponse(response);
    }

    async getOrganizationMembers(orgId: string) {
        const response = await fetch(`${API_BASE_URL}/organizations/${orgId}/members`, {
            headers: await this.getAuthHeaders(),
        });

        return this.handleResponse(response);
    }
}

export const organizationsApi = new OrganizationsApi();