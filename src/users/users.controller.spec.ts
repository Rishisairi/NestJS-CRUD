import { Test, TestingModule } from '@nestjs/testing';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { User } from './entities/user.entity';
import * as bcrypt from 'bcrypt';

describe('UsersController', () => {
  let controller: UsersController;
  const usersService = {
    create: jest.fn(),
    update: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [{ provide: UsersService, useValue: usersService }],
    }).compile();

    controller = module.get<UsersController>(UsersController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('hashes new passwords and omits passwords from create responses', async () => {
    jest.spyOn(bcrypt, 'hash').mockResolvedValue('hashed-password');
    usersService.create.mockImplementation(async (user: User) => ({ id: 1, ...user }));

    await expect(
      controller.create({ name: 'Ada', email: 'ada@example.com', password: 'plain-password' } as User),
    ).resolves.toEqual({ id: 1, name: 'Ada', email: 'ada@example.com' });
    expect(usersService.create).toHaveBeenCalledWith({
      name: 'Ada',
      email: 'ada@example.com',
      password: 'hashed-password',
    });
  });

  it('hashes supplied password updates and omits passwords from update responses', async () => {
    jest.spyOn(bcrypt, 'hash').mockResolvedValue('hashed-password');
    usersService.update.mockImplementation(async (id: number, user: User) => ({ id, ...user }));

    await expect(
      controller.update(1, { password: 'plain-password' } as User),
    ).resolves.toEqual({ id: 1 });
    expect(usersService.update).toHaveBeenCalledWith(1, { password: 'hashed-password' });
  });
});