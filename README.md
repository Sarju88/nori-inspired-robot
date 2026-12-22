# Nori-inspired mobile manipulator

A concept for a compact wheeled robot with two covered SO-101 arms, wrist cameras, a two-eye display, and a telescoping body. The custom drive base houses two low-mounted lithium iron phosphate (LFP) battery packs and the drive electronics. The robot measures **100 cm lowered and 120 cm raised**, from the floor to the top of the head housing.

![Three-quarter concept render showing the rounded rectangular base, telescoping mast, covered arms, and two-eye display](images/robot-lowered.png)

## Design at a glance

| Subsystem | Current concept |
| --- | --- |
| Drive base | Rounded rectangular enclosure, about 460 × 360 mm excluding wheels. Two exposed brushless drive wheels in a differential-drive layout and two passive rear casters. |
| Battery bays | Two cuboid LFP pack envelopes, each about 190 × 100 × 87 mm in the model. Separate removable trays sit low on opposite sides of the centerline. A partition separates the drive-controller bay. |
| Drive power | 24 V nominal system class. Pack configuration, fully charged voltage, BMS limits, charging method, and motor controllers depend on selected hardware. |
| Lift | 200 mm of modeled travel. Three nested rectangular sleeves cover the pillar. A linear actuator provides lift and a separate keyed aluminum guide carries lateral loads in the concept. A protected cable loop connects the fixed base to the moving chest. |
| Arms | Two SO-101 follower arms with graphite shoulder, upper-arm, and forearm covers, satin side panels, and separate wrist-camera housings. The grippers and joints are accessible. |
| Chest | Removable front panel, configurable compute tray for a Raspberry Pi or Jetson Orin Nano 8GB, and space for arm, lift, and audio electronics. |
| Head | Standard HDMI display in an angular housing, two portrait-style eyes, and two side-mounted speech speakers. |

Dimensions describe the concept geometry. Battery, motor, computer, actuator, and display models are still open.

## Images and schematics

- [Raised cutaway](images/robot-raised-cutaway.png) shows the battery trays, drive electronics, lift, and chest electronics.
- [Top view](images/robot-top.png) shows the chassis footprint and arm placement.
- [Underside view](images/robot-underside.png) shows the wheel and caster arrangement.
- [System schematics](docs/schematics.md) show mechanical stacking, lift motion, power distribution, and control connections.
- [Build logistics](docs/build-logistics.md) covers sourcing, assembly order, and prototype acceptance checks.

## Interactive 3D viewer

The [viewer source](site/) contains the HTML entry point, styles, controls, and 3D model. To run it locally, start `python3 -m http.server 8000 --directory site` from the repository root and open [localhost:8000](http://localhost:8000). The viewer loads Three.js from a CDN.

The [gh-pages branch](https://github.com/Sarju88/nori-inspired-robot/tree/gh-pages) holds the same files at its root for branch-based deployment. GitHub Pages requires an eligible plan for private repositories.

## Prototype status

The 3D viewer was exercised at both lift endpoints with the cutaway open and closed. The nested mast covers overlap in the modeled positions. An earlier check found no wrist-camera shield interference with the jaws in the displayed pose. The later arm covers still need full joint-range and camera field-of-view checks. Chassis stability, physical fit, lift capacity, electrical compatibility, and runtime remain unverified.

## References

- [Nori L3 reference image](https://imageio.forbes.com/specials-images/imageserve/6a84d548b87ae6b1847359ea/Nori-L3-is-a-wheeled-humanoid-robot-from-Nori-Robotics-in-San-Francisco-/0x0.jpg?height=1429&width=480&fit=bounds) informed the overall silhouette.
- [XLeRobot](https://github.com/Vector-Wangel/XLeRobot) provided the original scale reference. The assembled RÅSKOG version was [estimated at about 120 cm to the head camera](https://robotoverflow.com/en/robot-database/xlerobot/).
- [TheRobotStudio SO-101 CAD and documentation](https://github.com/TheRobotStudio/SO-ARM100) provided the arm geometry used in the renders. [Hugging Face LeRobot assembly guide](https://huggingface.co/docs/lerobot/main/assemble_so101).
