# **App Name**: Esports Arena

## Core Features:

- User Authentication: Secure user login/registration using Firebase Authentication with Google login.
- Ongoing Contests Display: Display live gaming and hackathon contests with details (name, game type, entry fee, prize, slots, start time, register button).
- Upcoming Contests Listing: List upcoming contests with basic details and a 'Registration Opens Soon' button.
- Contest Registration & Payment: Handle contest registration by redirecting users to a payment gateway (Razorpay or similar) upon clicking 'Register'.
- Payment Confirmation: Capture User ID, Contest ID, Payment ID, Timestamp, and Registration status on successful payment, and store the record to Firestore.
- Registration Records: Display the contests the user is currently registered to including contest name, game type, date & time, status, and Room ID
- Winnings History: Show the contests where the user has won, their position, and winning amount based on admin updates.
- User Profile Management: Enable users to view and edit their profile details (name, email, mobile number, college/city).

## Style Guidelines:

- Primary color: Dark, saturated purple (#9C27B0) to reflect a gaming and competitive atmosphere.
- Background color: Very dark desaturated purple (#1A111C), complementing the dark theme.
- Accent color: Bright yellow (#FFEB3B) to highlight interactive elements and calls to action, ensuring visibility against the dark backdrop.
- Font: 'Space Grotesk' (sans-serif) for a techy, modern feel, suitable for headlines and short amounts of text; 'Inter' (sans-serif) for body text.
- Use icons representing different game types and contest categories, with a glowing or neon effect to enhance the gaming aesthetic.
- Mobile-first, clean, and minimal layout with a bottom navigation bar for easy access to the dashboard tiles.
- Subtle animations and transitions to enhance user experience, such as loading animations and interactive button effects.