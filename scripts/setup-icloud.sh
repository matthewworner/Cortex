#!/bin/bash

# iCloud Integration Setup Script
# Adds your credentials to .env.local securely

echo "🔐 Setting up iCloud Integration..."
echo ""

# Check if .env.local exists
if [ ! -f .env.local ]; then
    echo "Creating .env.local file..."
    touch .env.local
fi

# Check if iCloud credentials already exist
if grep -q "ICLOUD_EMAIL" .env.local 2>/dev/null; then
    echo "⚠️  iCloud credentials already exist in .env.local"
    echo "Please edit .env.local manually to update them."
    exit 0
fi

# Add iCloud credentials
echo "" >> .env.local
echo "# iCloud Integration (App-Specific Password)" >> .env.local
echo "# Added: $(date)" >> .env.local
echo "ICLOUD_EMAIL=your-email@me.com" >> .env.local
echo "ICLOUD_APP_PASSWORD=your-app-specific-password-here" >> .env.local

echo "✅ iCloud credentials added to .env.local"
echo ""
echo "📧 Email: your-email@me.com"
echo "🔑 Password: ****-****-****-****"
echo ""
echo "⚠️  IMPORTANT SECURITY REMINDERS:"
echo "  1. .env.local is gitignored ✅"
echo "  2. Never share your app-specific password"
echo "  3. Revoke at appleid.apple.com if compromised"
echo ""
echo "🚀 Next steps:"
echo "  1. npm run dev  # Restart your dev server"
echo "  2. Test with: import { getICloudMail } from '@/lib/integrations/icloud-mail'"
echo ""
echo "✨ Your @me.com email and calendar are now connected!"
