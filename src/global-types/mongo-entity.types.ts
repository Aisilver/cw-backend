import type { Account } from "@shared/entities/account.entity.js";
import type { Media } from "@shared/entities/media.entity.js";
import type { User } from "@shared/entities/user.entity.js";
import type { ObjectId } from "mongodb";

type Entity = {_id: ObjectId, createdAt: Date}

export type UserEntity = User & Entity

export type AccountEntity = Account<ObjectId> & Entity

export type MediaEntity = Media & Entity