export type CreateEntity = {
    name: string,
    userName: string,
    password: string,
    phone: string,
    gender: string,
    profileImage: {
        publicId: string,
        url: string,
    },
    adminRole: string,
    notificationToken: string
}