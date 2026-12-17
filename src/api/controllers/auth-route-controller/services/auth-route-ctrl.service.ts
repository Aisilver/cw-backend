import { _CollectionsManager } from "../../../../database/classes/collections-manager.class.js";
import { config } from "dotenv";
import { API_COOKIES_KEY_CONSTANT } from "../../../../constants/api-cookies-keys.const.js";
import { TIME_CONSTANT } from "../../../../constants/time-in-seconds.const.js";
import type { Response } from "express";
import { JWTConfigurator } from "../../../../classes/jwt-configurator/jwt-configurator.class.js";
import type { ApiJWTPayload } from "../../../../global-types/jwt-payload.type.js";
import { _AuthControllerCacheService } from "./auth-route-cache.service.js";
import type { Admin, Document } from "mongodb";
import { MongoHelper } from "../../../../classes/mongo-helper/mongo-helper.class.js";
import type { Account } from "@shared/entities/account.entity.js";
import type { Media } from "@shared/entities/media.entity.js";
import type { User } from "@shared/entities/user.entity.js";
import type { Student } from "@shared/entities/student.entity.js";
import type { Parent } from "@shared/entities/parent.entity.js";
import type { Teacher } from "@shared/entities/teacher.entity.js";
import type { AccountEntity, EnrollmentEntity, TeacherLessonEntity } from "../../../../global-types/mongo-entity.types.js";
import type { Order } from "@shared/entities/order-entity.js";
import type { GetAccountQueryMap } from "@shared/routes/acct-route/get-account-query-map.type.js";

config()

const {ENV} = process.env,

{WEEK_MS} = TIME_CONSTANT,

{REFRESH_TOKEN_KEY} = API_COOKIES_KEY_CONSTANT

export class AuthControllerService {
    private jwtConfig = new JWTConfigurator()

    private mongoHelper = new MongoHelper()
    
    private setRefreshTokenIntoResponseCookie (res: Response, refreshToken: string) {
        res.cookie(REFRESH_TOKEN_KEY, refreshToken, 
            {
                httpOnly: true, 
                secure: ENV == 'production',
                sameSite: ENV == "production" ? "none" : "lax",
                maxAge: WEEK_MS
            }
        )
    }

    setResponseRefeshTokenAndGetAccessToken (res: Response, payload: ApiJWTPayload) {
        const {userId} = payload,
        
        newAccessToken = this.jwtConfig.generateAccessToken(payload),
    
        newRefreshToken = this.jwtConfig.generateRefreshToken(payload)
    
        _AuthControllerCacheService.REFRESH_TOKENS.delete(userId)

        _AuthControllerCacheService.REFRESH_TOKENS.set(newRefreshToken, userId)

        this.setRefreshTokenIntoResponseCookie(res, newRefreshToken)

        return newAccessToken
    }

   AccountSignInDocumentPipeline(options: GetAccountQueryMap = {}): Document[] {

        const include = (key: keyof GetAccountQueryMap) =>
            !options.full == false || !options[key] == false;

        const stages: Document[] = [

            // User (always)
            {
                $lookup: this.mongoHelper.LookUpBuilder<Account, User>({
                    from: "users",
                    localField: "userId",
                    foreignField: "_id",
                    as: "user"
                })
            },
            {$unwind: this.mongoHelper.UnwindBuilder<Account>("user")},

            // Profile image (always)
            {
                $lookup: this.mongoHelper.LookUpBuilder<Account, Media>({
                    from: "medias",
                    localField: "profileImgId",
                    foreignField: "_id",
                    as: "profileImg"
                })
            },
            {$unwind: this.mongoHelper.UnwindBuilder<Account>("profileImg")}
        ];

        // Student (also required by myParent)
        if (include("inc_student") || include("inc_myParent")) {
            stages.push(
                {
                    $lookup: this.mongoHelper.LookUpBuilder<Account, Student>({
                        from: "students",
                        localField: "studentId",
                        foreignField: "_id",
                        as: "student"
                    })
                },
                {$unwind: this.mongoHelper.UnwindBuilder<Account>("student")}
            );
        }

        if (include("inc_parent")) {
            stages.push(
                {
                    $lookup: this.mongoHelper.LookUpBuilder<Account, Parent>({
                        from: "parents",
                        localField: "parentId",
                        foreignField: "_id",
                        as: "parent"
                    })
                },
                {$unwind: this.mongoHelper.UnwindBuilder<Account>("parent")}
            );
        }

        if (include("inc_teacher")) {
            stages.push(
                {
                    $lookup: this.mongoHelper.LookUpBuilder<Account, Teacher>({
                        from: "teachers",
                        localField: "teacherId",
                        foreignField: "_id",
                        as: "teacher"
                    })
                },
                {$unwind: this.mongoHelper.UnwindBuilder<Account>("teacher")}
            );
        }

        if (include("inc_admin")) {
            stages.push(
                {
                    $lookup: this.mongoHelper.LookUpBuilder<Account, Admin>({
                        from: "admins",
                        localField: "adminId",
                        foreignField: "_id",
                        as: "admin"
                    })
                },
                {$unwind: this.mongoHelper.UnwindBuilder<Account>("admin")}
            );
        }

        if (include("inc_myKids")) {
            stages.push({
                $lookup: this.mongoHelper.LookUpBuilder<AccountEntity, Student>({
                    from: "students",
                    localField: "parentId",
                    foreignField: "parentId",
                    as: "myKids"
                })
            });
        }

        if (include("inc_myEnrolments")) {
            stages.push({
                $lookup: this.mongoHelper.LookUpBuilder<AccountEntity, EnrollmentEntity>({
                    from: "enrollments",
                    localField: "studentId",
                    foreignField: "studentId",
                    as: "myEnrolments"
                })
            });
        }

        if (include("inc_myLessons")) {
            stages.push({
                $lookup: this.mongoHelper.LookUpBuilder<AccountEntity, TeacherLessonEntity>({
                    from: "teacherLessons",
                    localField: "teacherId",
                    foreignField: "teacherId",
                    as: "myLessons"
                })
            });
        }

        if (include("inc_myOrders")) {
            stages.push({
                $lookup: this.mongoHelper.LookUpBuilder<AccountEntity, Order>({
                    from: "orders",
                    localField: "_id",
                    foreignField: "accountId",
                    as: "myOrders"
                })
            });
        }

        if (include("inc_myParent")) {
            stages.push(
                {
                    $lookup: this.mongoHelper.LookUpBuilder<AccountEntity, Parent>({
                        from: "parents",
                        //@ts-ignore
                        localField: "student.parentId",
                        foreignField: "_id",
                        as: "myParent"
                    })
                },
                {$unwind: this.mongoHelper.UnwindBuilder<AccountEntity>("myParent")}
            );
        }

        return stages;
    }
}