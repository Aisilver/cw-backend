export type GetAccountQueryMap = {
    byStudentId?: string;
    byTeacherId?: string;
    byParentId?: string;
    noCache?: boolean;
    full?: boolean;
    inc_student?: boolean;
    inc_parent?: boolean;
    inc_teacher?: boolean;
    inc_admin?: boolean;
    inc_myKids?: boolean;
    inc_myEnrolments?: boolean;
    inc_myLessons?: boolean;
    inc_myOrders?: boolean;
    inc_myParent?: boolean;
}

export type GetAccountsQueryMap = {
    keyword?: string
}