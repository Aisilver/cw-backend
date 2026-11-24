import type { Account } from "@shared/entities/account.entity.js";
import type { EntityBase } from "@shared/entities/common/entity-base.js";
import type { User } from "@shared/entities/user.entity.js";
import type { ObjectId } from "mongodb";

export type UserEntity = User & EntityBase<ObjectId>

export type AccountEntity = Account<ObjectId>