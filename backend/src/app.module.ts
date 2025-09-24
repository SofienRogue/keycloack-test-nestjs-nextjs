import {MiddlewareConsumer, Module} from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import {
  KeycloakConnectModule,
  PolicyEnforcementMode,
  ResourceGuard,
  RoleGuard,
  TokenValidation,
  AuthGuard,
} from 'nest-keycloak-connect';
import { KeyclockModule } from './keyclock/keyclock.module';
import { OrganizationModule } from './organization/organization.module';
import { APP_GUARD } from '@nestjs/core';
import {ClsModule} from "nestjs-cls";
import {RealmMiddleware} from "./utils/realm.middleware";
import keyCloakConfig from './keyclock/config/keycloak.config';
import {ConfigModule} from "@nestjs/config";
import {KeycloakConfigService} from "./keyclock/keycloak-config.service";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [keyCloakConfig],
      envFilePath: ['.env'],
    }),
    KeycloakConnectModule.registerAsync({
      useExisting: KeycloakConfigService,
      imports: [ConfigModule],
    }),
  /* KeycloakConnectModule.register({
    authServerUrl: 'http://localhost:8080',
    realm: 'master',
    clientId: 'nestjs-backend',
    secret: 'id8eJ3hfcfzvYgYtYMfJuXtvjcNUnfmU',
    policyEnforcement: PolicyEnforcementMode.PERMISSIVE,
    tokenValidation: TokenValidation.ONLINE,
         multiTenant: {
      realmResolver: (request) => {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment,@typescript-eslint/no-unsafe-call,@typescript-eslint/no-unsafe-member-access
        const realm = request.get('x-realm');
        // eslint-disable-next-line @typescript-eslint/no-unsafe-return
        return realm || 'master';
      },
      realmSecretResolver: (realm, request) => {
        const secrets = {
          'custom-realm': {
            clientId: 'nestjs-backend',
            secret: 'id8eJ3hfcfzvYgYtYMfJuXtvjcNUnfmU',
          },
          master: {
            clientId: 'nestjs-backend',
            secret: 'id8eJ3hfcfzvYgYtYMfJuXtvjcNUnfmU',
          },
        };

        // Override request with correct clientId
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment,@typescript-eslint/no-unsafe-member-access
        request.clientId = secrets[realm]?.clientId;

        // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access,@typescript-eslint/no-unsafe-return
        return secrets[realm]?.secret;
      },
      realmAuthServerUrlResolver: (realm) => {
        const authServerUrls = {
          'nestjs-backend': 'http://localhost:8080',
          master: 'http://localhost:8080',
        };
        // eslint-disable-next-line @typescript-eslint/no-unsafe-return
        return authServerUrls[realm];
      },
    },
    }),*/
    ClsModule.forRoot({
      global: true,
      middleware: { mount: true },
    }),
    KeyclockModule,
    OrganizationModule,
  ],
  controllers: [AppController],
  providers: [
    {
      provide: APP_GUARD,
      useClass: AuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: ResourceGuard,
    },
    {
      provide: APP_GUARD,
      useClass: RoleGuard,
    },
    AppService,
  ],
})
export class AppModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
        .apply(RealmMiddleware)
        .forRoutes('*'); // Apply to all routes
  }
}
