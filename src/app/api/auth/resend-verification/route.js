import { NextResponse } from 'next/server';
import crypto from 'crypto';
import prisma from '@/lib/prismakey';
import { sendVerificationEmail } from '@/lib/email';

export async function POST(request) {
  try {
    const { email } = await request.json();

    if (!email?.trim()) {
      return NextResponse.json(
        { errors: { email: 'Email is required' } },
        { status: 400 }
      );
    }

    // Find user
    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase().trim() },
    });

    if (!user) {
      // Don't reveal if email exists - return generic success for security
      return NextResponse.json({
        message: 'If an account exists, a verification email has been sent.',
      });
    }

    if (user.emailVerified) {
      return NextResponse.json(
        { errors: { email: 'Email is already verified. You can log in.' } },
        { status: 400 }
      );
    }

    // Check for existing unused verification token (not expired)
    const existingToken = await prisma.emailVerification.findFirst({
      where: {
        userId: user.id,
        usedAt: null,
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: 'desc' },
    });

    if (existingToken) {
      // Token still valid - don't allow resend yet
      const hoursLeft = Math.ceil((existingToken.expiresAt - new Date()) / (1000 * 60 * 60));
      return NextResponse.json(
        {
          errors: {
            email: `A verification email was already sent. Link expires in ${hoursLeft} hour(s).`,
          },
        },
        { status: 429 }
      );
    }

    // Create new verification token (24 hours expiry)
    const verificationToken = crypto.randomBytes(32).toString('hex');

    await prisma.emailVerification.create({
      data: {
        userId: user.id,
        token: verificationToken,
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      },
    });

    // Send verification email
    try {
      await sendVerificationEmail(user.email, user.firstName, verificationToken);
      console.log('✅ Resent verification email to', user.email);
    } catch (emailError) {
      console.error('❌ Resend verification email failed:', emailError);
      return NextResponse.json(
        { error: 'Failed to send verification email. Please try again.' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      message: 'Verification email sent successfully. Please check your inbox.',
    });

  } catch (error) {
    console.error('Resend verification error:', error);
    return NextResponse.json(
      { error: 'Something went wrong. Please try again.' },
      { status: 500 }
    );
  }
}