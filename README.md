# Tilt Dodge Game

A simple mobile game built with React Native and Expo where you tilt your device to dodge falling blocks.

## Features
- **Tilt Controls**: Move the player left and right by tilting your device (uses Accelerometer).
- **Endless Gameplay**: Blocks fall continuously.
- **Scoring**: Score points for every block you successfully dodge.
- **High Score**: Your best score is saved automatically.

## How to Run
1.  **Install Dependencies**:
    ```bash
    npm install
    ```
2.  **Start the App**:
    ```bash
    npx expo start
    ```
3.  **Play**:
    -   Scan the QR code with the **Expo Go** app on your Android or iOS device.
    -   Tilt your phone to move the green square.
    -   Avoid the red falling blocks!

## Technologies Used
-   React Native
-   Expo
-   `expo-sensors` (Accelerometer)
-   `@react-native-async-storage/async-storage` (Persistence)

## Project Structure
-   `App.js`: Contains all the game logic, styling, and rendering in a single file for simplicity.
