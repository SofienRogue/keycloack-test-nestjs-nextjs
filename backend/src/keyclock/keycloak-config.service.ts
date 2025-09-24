import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
    KeycloakConnectOptions,
    KeycloakConnectOptionsFactory,
    PolicyEnforcementMode,
    TokenValidation,
} from 'nest-keycloak-connect';

@Injectable()
export class KeycloakConfigService implements KeycloakConnectOptionsFactory {
    constructor(private readonly configService: ConfigService) {}

    createKeycloakConnectOptions(): KeycloakConnectOptions {
        return {
            authServerUrl: this.configService.get('keycloak.baseUrl', 'http://localhost:8080'),
            realm: this.configService.get('keycloak.realm', 'master'),
            clientId: this.configService.get('keycloak.clientId', 'nestjs-backend'),
            secret: this.configService.get('keycloak.clientSecret', 'secret'),
            policyEnforcement: PolicyEnforcementMode.PERMISSIVE,
            tokenValidation: TokenValidation.ONLINE,
        };
    }
}
