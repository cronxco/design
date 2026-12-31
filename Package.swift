// swift-tools-version: 6.0
import PackageDescription

let package = Package(
    name: "CronxDesign",
    platforms: [.iOS(.v17), .watchOS(.v10), .macOS(.v14)],
    products: [.library(name: "CronxDesign", targets: ["CronxDesign"])],
    targets: [.target(name: "CronxDesign")]
)
