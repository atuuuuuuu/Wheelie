// swift-tools-version:5.9
import PackageDescription

let package = Package(
    name: "Wheelie",
    platforms: [.macOS(.v14)],
    targets: [
        .executableTarget(name: "Wheelie", path: "Sources/Wheelie"),
        .testTarget(name: "WheelieTests", dependencies: ["Wheelie"], path: "Tests/WheelieTests"),
    ]
)
