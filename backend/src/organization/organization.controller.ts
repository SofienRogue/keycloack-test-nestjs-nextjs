import {Body, Controller, Delete, Get, Param, Post, Put, UseGuards, ValidationPipe,} from '@nestjs/common';
import {AuthenticatedUser, Resource, RoleMatchingMode, Roles, Scopes, Unprotected,} from 'nest-keycloak-connect';
import {OrganizationService} from './organization.service';
import {OrganizationAuthGuard} from "./guards/organization-auth.guard";
import {OrganizationRoles} from "./decorators/organization-roles.decorator";
import {ApiBearerAuth} from "@nestjs/swagger";
import {OrganizationRoleEnum} from "./organization.enum";
import {JoinOrganizationDto} from "./dto/join-organization.dto";
import {CreateOrganizationDto} from "./dto/create-organization.dto";

@ApiBearerAuth()
//@UseGuards(AuthGuard)
@Controller('organizations')
@Resource('organization')
export class OrganizationController {
  constructor(private readonly organizationService: OrganizationService) {}

  @Post()
  @Scopes('GET')
  /*@Roles({
    roles: ['nestjs-backend:nestjs-client-role'],
    mode: RoleMatchingMode.ANY,
  })*/
  async createOrganization(
    @Body()
    createOrganizationDto: CreateOrganizationDto,
    @AuthenticatedUser() user: any,
  ) {

    const userEmail = user.email || user.preferred_username;
        return this.organizationService.createOrganization(createOrganizationDto,
          userEmail
        );
  }

  @Post('join')
  @Scopes('join')
  async joinOrganization(
    @Body() joinOrganizationDto: JoinOrganizationDto,
    @AuthenticatedUser() user: any,
  ) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment,@typescript-eslint/no-unsafe-member-access
    const userEmail = user.email || user.preferred_username;
    return this.organizationService.joinOrganization(userEmail, joinOrganizationDto);
  }

  @Get('my')
  @Scopes('view')
  async getMyOrganizations(@AuthenticatedUser() user: any) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment,@typescript-eslint/no-unsafe-member-access
    const userEmail = user.email || user.preferred_username;
    return this.organizationService.getUserOrganizations(userEmail);
  }

  @Get(':id')
  @Scopes('view')
  async getOrganization(@Param('id') orgId: string) {
    return this.organizationService.getOrganizationDetails(orgId);
  }

  @Get(':id/members')
  @Scopes('view')
  async getOrganizationMembers(@Param('id') orgId: string) {
    const orgDetails =
      await this.organizationService.getOrganizationDetails(orgId);
    return {
      members: orgDetails.members,
      total: orgDetails.memberCount,
    };
  }

  @Put(':id')
  @UseGuards(OrganizationAuthGuard)
  @OrganizationRoles(OrganizationRoleEnum.ADMIN, OrganizationRoleEnum.OWNER)
  async updateOrganization(
      @Param('id') orgId: string,
      @Body(new ValidationPipe()) updates: any,
      @AuthenticatedUser() user: any,
  ) {
    const userEmail = user.email || user.preferred_username;
      console.log('Updating org:', orgId, 'with', updates, 'by', userEmail);
    //return this.organizationService.updateOrganization(orgId, updates, userEmail);
  }

  @Delete(':id/leave')
  @Scopes('leave')
  async leaveOrganization(
    @Param('id') orgId: string,
    @AuthenticatedUser() user: any,
  ) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment,@typescript-eslint/no-unsafe-member-access
    const userEmail = user.email || user.preferred_username;
    return this.organizationService.leaveOrganization(orgId, userEmail);
  }

  @Delete(':id')
  @Roles({ roles: ['admin'], mode: RoleMatchingMode.ANY })
  async deleteOrganization(
    @Param('id') orgId: string,
    @AuthenticatedUser() user: any,
  ) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment,@typescript-eslint/no-unsafe-member-access
    const userEmail = user.email || user.preferred_username;
    return this.organizationService.deleteOrganization(orgId, userEmail);
  }

  @Get('health')
  @Unprotected()
  health() {
    return {
      status: 'OK',
      message: 'Organizations service is running',
      timestamp: new Date().toISOString(),
      keycloakVersion: '25.0.0',
    };
  }
}
