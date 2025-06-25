import NextAuth from "next-auth";
import { connectToDatabase } from "@/lib/mongodb";
import User from "@/models/User";
import CredentialsProvider from "next-auth/providers/credentials";
import { JWT_SECRET } from "@/lib/config";
import { compare } from "bcrypt";
import type { SessionStrategy } from "next-auth";
import { JWT } from "next-auth/jwt";
import { Session, User as NextAuthUser } from "next-auth";

// Use the User interface from the model
import { IUser } from "@/models/User";

export const authOptions = {
  providers: [
    CredentialsProvider({
      id: "credentials",
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "text" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Vui lòng nhập email và mật khẩu");
        }

        await connectToDatabase();
        
        const user = await User.findOne({ email: credentials.email }).select("+password");
        
        if (!user) {
          throw new Error("Email không tồn tại");
        }
        
        const isPasswordMatch = await compare(credentials.password, user.password);
        
        if (!isPasswordMatch) {
          throw new Error("Mật khẩu không chính xác");
        }
        
        return {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          role: user.role,
        };
      }
    })
  ],
  session: {
    strategy: "jwt" as SessionStrategy,
  },
  callbacks: {
    async jwt({ token, user }: { token: JWT; user?: NextAuthUser }) {
      // Initial sign in
      if (user) {
        token.id = user.id;
        token.role = user.role;
      }
      return token;
    },
    async session({ session, token }: { session: Session; token: JWT }) {
      if (token) {
        session.user.id = token.id as string;
        session.user.role = token.role as IUser['role'];
      }
      return session;
    }
  },
  pages: {
    signIn: "/dang-nhap",
    error: "/dang-nhap",
  },
  secret: JWT_SECRET,
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST }; 