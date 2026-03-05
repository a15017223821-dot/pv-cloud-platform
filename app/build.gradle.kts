plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

val copyWebAssets by tasks.registering(Copy::class) {
    from(rootProject.projectDir) {
        include("*.html", "*.htm", "*.css", "*.js", "*.json")
        include("**/*.html", "**/*.htm", "**/*.css", "**/*.js", "**/*.json")
        include("**/*.png", "**/*.jpg", "**/*.jpeg", "**/*.gif", "**/*.svg", "**/*.webp", "**/*.ico")
        exclude("app/**", "build/**", ".gradle/**", "gradle/**")
    }
    into(layout.buildDirectory.dir("generated/webAssets"))
}

android {
    namespace = "com.pv.assistant"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.pv.assistant"
        minSdk = 24
        targetSdk = 35
        versionCode = 1
        versionName = "1.0"

        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }

    buildFeatures {
        viewBinding = true
    }

    sourceSets {
        getByName("main") {
            assets.srcDir(layout.buildDirectory.dir("generated/webAssets"))
        }
    }
}

tasks.named("preBuild") {
    dependsOn(copyWebAssets)
}

dependencies {
    implementation("androidx.core:core-ktx:1.13.1")
    implementation("androidx.appcompat:appcompat:1.7.0")
    implementation("com.google.android.material:material:1.12.0")
}
