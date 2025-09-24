import { Provider, Scope, Logger } from '@nestjs/common';
import KeycloakAdminClient from '@keycloak/keycloak-admin-client';
import { ClsService } from 'nestjs-cls';
import { ConfigService } from '@nestjs/config';

const logger = new Logger('KeycloakAdminClientProvider');

export const KeycloakAdminClientProvider: Provider = {
    provide: KeycloakAdminClient,
    useFactory: async (configService: ConfigService, clsService: ClsService) => {
        try {
            const adminClient = new KeycloakAdminClient({
                baseUrl: configService.getOrThrow('keycloak.baseUrl'),
                realmName: configService.getOrThrow('keycloak.realm'),
            });

            // Authenticate on creation
            await adminClient.auth({
                username: configService.getOrThrow('keycloak.adminUsername'),
                password: configService.getOrThrow('keycloak.adminPassword'),
                grantType: configService.getOrThrow('keycloak.grantType'),
                clientId: configService.getOrThrow('keycloak.clientId'),
                clientSecret: configService.getOrThrow('keycloak.clientSecret'),
            });

            logger.log('✅ Keycloak Admin Client authenticated successfully');

            return adminClient;
        } catch (error) {
            logger.error('❌ Failed to create Keycloak Admin Client', error);
            throw new Error(`Keycloak Admin Client initialization failed: ${error.message}`);
        }
    },
    inject: [ConfigService, ClsService],
    scope: Scope.REQUEST,
};