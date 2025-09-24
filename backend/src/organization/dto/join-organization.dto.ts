import { IsString, IsOptional, IsNotEmpty, IsEnum, ValidateNested } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { OrganizationRoleEnum } from '../organization.enum'; // adjust path

export class OrganizationRoleDto {
    @ApiProperty({ enum: OrganizationRoleEnum })
    @IsEnum(OrganizationRoleEnum, { message: 'Role name must be a valid OrganizationRoleEnum' })
    name: OrganizationRoleEnum;

    @ApiProperty({ example: 'Administrator with full permissions' })
    @IsString()
    @IsNotEmpty({ message: 'Role description is required' })
    description: string;
}

export class JoinOrganizationDto {
    @ApiProperty({ example: 'org-12345' })
    @IsString()
    @IsNotEmpty({ message: 'Organization ID is required' })
    orgId: string;

    @ApiProperty({ type: [OrganizationRoleDto], required: false })
    @IsOptional()
    @ValidateNested({ each: true })
    @Type(() => OrganizationRoleDto)
    role?: OrganizationRoleDto[];
}
