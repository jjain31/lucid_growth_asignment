import { NestFactory } from "@nestjs/core";
import { AppModule } from "./src/app.module";

async function testBuild() {
  try {
    const app = await NestFactory.create(AppModule);
    console.log("✅ Application built successfully!");
    console.log("✅ All modules loaded correctly");
    await app.close();
    process.exit(0);
  } catch (error) {
    console.error("❌ Build test failed:", error);
    process.exit(1);
  }
}

testBuild();
