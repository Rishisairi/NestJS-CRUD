import { Controller, Get, Post, Body, Put, Param, Delete, NotFoundException } from '@nestjs/common';
import { UsersService } from './users.service';
import { User } from './entities/user.entity';
import * as bcrypt from 'bcrypt';

@Controller('users')
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
  ) {}

  @Get()
  findAll() {
    return this.usersService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: number) {
    return this.usersService.findOne(id);
  }

  @Post()
  async create(@Body() user: User) {
    const created = await this.usersService.create({
      ...user,
      password: await bcrypt.hash(user.password, 12),
    });
    return { id: created.id, name: created.name, email: created.email };
  }

  @Put(':id')
  async update(@Param('id') id: number, @Body() user: User) {
    const update = { ...user };
    if (update.password !== undefined) {
      update.password = await bcrypt.hash(update.password, 12);
    }
    const updated = await this.usersService.update(id, update);
    if (!updated) {
      throw new NotFoundException(`User ${id} not found`);
    }
    return { id: updated.id, name: updated.name, email: updated.email };
  }

  @Delete(':id')
  remove(@Param('id') id: number) {
    return this.usersService.remove(id);
  }

}