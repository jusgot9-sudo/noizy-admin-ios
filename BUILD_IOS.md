# NOIZY ADMIN iOS build

This project is a Capacitor iOS wrapper for the hosted admin panel at:
`https://noizycheat.store/admin2010`

## Build on macOS

1. Install Node.js, pnpm, Xcode, and CocoaPods.
2. Run `pnpm install`.
3. Run `pnpm build:static`.
4. Run `pnpm exec cap sync ios`.
5. Open `ios/App/App.xcworkspace` in Xcode (not the `.xcodeproj`).
6. Select the `App` target, set a unique Apple Bundle Identifier if needed, choose the Apple Developer Team, and configure Signing & Capabilities.
7. Select an iPhone or `Any iOS Device (arm64)`, then use **Product → Archive**.
8. In Organizer, choose **Distribute App** to export an IPA or upload it to App Store Connect/TestFlight.

The backend, OAuth, database, and admin authorization remain server-side. The app requires the hosted site and its API to be online. Google/Manus sign-in must be tested on a real device, and the production OAuth redirect/origin configuration must remain valid.
