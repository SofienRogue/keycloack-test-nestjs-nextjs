import { registerAs } from '@nestjs/config';
import { KeycloakConfig } from './keyclock-config.type';
import { IsString } from 'class-validator';
import validateConfig from "../../utils/validate-config";

class EnvironmentVariablesValidator {
  @IsString()
  KEYCLOAK_AUTH_SERVER_URL: string;

  @IsString()
  KEYCLOAK_AUTH_REALM: string;

  @IsString()
  KEYCLOAK_ADMIN_USERNAME: string;

  @IsString()
  KEYCLOAK_ADMIN_PASSWORD: string;

  @IsString()
  KEYCLOAK_GRANT_TYPE: string;

  @IsString()
  KEYCLOAK_CLIENT_ID: string;

  @IsString()
  KEYCLOAK_CLIENT_SECRET: string;
}

export default registerAs<KeycloakConfig>('keycloak', () => {
  validateConfig(process.env, EnvironmentVariablesValidator);

  return {
    baseUrl: process.env.KEYCLOAK_AUTH_SERVER_URL,
    realm: process.env.KEYCLOAK_AUTH_REALM,
    adminUsername: process.env.KEYCLOAK_ADMIN_USERNAME,
    adminPassword: process.env.KEYCLOAK_ADMIN_PASSWORD,
    grantType: process.env.KEYCLOAK_GRANT_TYPE,
    clientId: process.env.KEYCLOAK_CLIENT_ID ?? 'nestjs-backend',
    clientSecret: process.env.KEYCLOAK_CLIENT_SECRET,
  };
});
