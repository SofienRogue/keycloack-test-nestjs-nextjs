import { Global, Module } from '@nestjs/common';
import { KeycloakAdminService } from './keycloak-admin.service';
import {KeycloakConfigService} from "./keycloak-config.service";
import {KeycloakAdminClientProvider} from "./keyclock-admin.provider";

@Global()
@Module({
  providers: [KeycloakAdminService, KeycloakConfigService, KeycloakAdminClientProvider],
  exports: [KeycloakAdminService, KeycloakConfigService],
})
export class KeyclockModule {}
