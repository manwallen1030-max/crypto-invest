import { NextResponse } from 'next/server';
import crypto from 'crypto';
import prisma from '@/lib/prismakey';
import { sendPasswordResetEmail } from '@/lib/email';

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

    // Always return generic success for security (don't reveal if email exists)
    if (!user) {
      return NextResponse.json({
        message: 'If an account exists, a password reset email has been sent.',
      });
    }

    // Check for existing unused reset token (not expired)
    const existingToken = await prisma.passwordReset.findFirst({
      where: {
        userId: user.id,
        usedAt: null,
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: 'desc' },
    });

    if (existingToken) {
      // Token still valid - don't allow another request yet
      return NextResponse.json(
        {
          errors: {
            email: 'A password reset email was already sent. Please check your inbox (link valid for 1 hour).',
          },
        },
        { status: 429 }
      );
    }

    // Create new password reset token (1 hour expiry)
    const resetToken = crypto.randomBytes(32).toString('hex');

    await prisma.passwordReset.create({
      data: {
        userId: user.id,
        token: resetToken,
        expiresAt: new Date(Date.now() + 60 * 60 * 1000), // 1 hour
      },
    });

    // Send password reset email
    try {
      await sendPasswordResetEmail(user.email, user.firstName, resetToken);
      console.log('✅ Password reset email sent to', user.email);
    } catch (emailError) {
      console.error('❌ Password reset email failed:', emailError);
      return NextResponse.json(
        { error: 'Failed to send reset email. Please try again.' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      message: 'If an account exists, a password reset email has been sent.',
    });

  } catch (error) {
    console.error('Forgot password error:', error);
    return NextResponse.json(
      { error: 'Something went wrong. Please try again.' },
      { status: 500 }
    );
  }
}