# Nori-inspired mobile manipulator

A concept for a compact wheeled robot with two covered SO-101 arms, wrist cameras, a Nord N200 face, a six-servo Stewart neck, a hidden chest display, and a telescoping body. The custom drive base houses two low-mounted lithium iron phosphate (LFP) battery packs and the drive electronics. The mast has **200 mm of travel**. The revised head raises the overall height relative to the original renders.

![Three-quarter concept render showing the rounded rectangular base, telescoping mast, covered arms, and two-eye display](images/robot-lowered.png)

## Design at a glance

| Subsystem | Current concept |
| --- | --- |
| Drive base | Rounded rectangular enclosure, about 460 × 360 mm excluding wheels. Two exposed brushless drive wheels in a differential-drive layout and two passive rear casters. |
| Battery bays | Two cuboid LFP pack envelopes, each about 190 × 100 × 87 mm in the model. Separate removable trays sit low on opposite sides of the centerline. A partition separates the drive-controller bay. |
| Drive power | 24 V nominal system class. Pack configuration, fully charged voltage, BMS limits, charging method, and motor controllers depend on selected hardware. |
| Lift | 200 mm of modeled travel. Three nested rectangular sleeves cover the pillar. A linear actuator provides lift and a separate keyed aluminum guide carries lateral loads in the concept. A protected cable loop connects the fixed base to the moving chest. |
| Arms | Two SO-101 follower arms with graphite shoulder, upper-arm, and forearm covers, satin side panels, and separate wrist-camera housings. The grippers and joints are accessible. |
| Chest | Two sideways-sliding doors conceal a [Hosyond 7-inch HDMI touchscreen](https://www.amazon.com/dp/B09XKC53NH) (B09XKC53NH, 1024 × 600). The moving chest also houses the Raspberry Pi or Jetson Orin Nano 8GB and arm, lift, and audio electronics. |
| Head | Landscape Nord N200 renders both eyes through a rounded perimeter ring and captures voice commands. The ring overlaps the screen edges and cracked corner, with a modeled clear opening of about 124 × 55 mm. The shell includes an approximately 169 × 79 mm landscape phone pocket and two slim antennae. A rotary Stewart platform mounts six servos on the moving chest collar and supports the phone cradle. |

Dimensions describe the concept geometry. Battery, motor, computer, actuator, and display models are still open.

## Head and chest interaction

The Nord stays visible as the face. The chest display sits behind the closed sliding doors and appears as they move apart. The Nord sends a voice intent to the chest computer, which opens both doors and routes the request to the display or media player. For “Resume Squid Game on Netflix,” use a supported playback device and the signed-in profile’s saved progress. End-to-end voice resume remains to be tested.

The [interactive viewer](https://sarju88.github.io/nori-inspired-robot/) shows the neck and phone and starts with the chest closed. Select **Head detail** for a close-up or **Show phone fit** to remove the front ring and inspect the recessed Nord. The removable collar shroud hides the servos and lower links while leaving the upper rods visible. Select **Expose neck** to inspect the linkage. Shroud clearance must be checked over the full neck travel before fabrication. The static images below show the earlier body concept. The modeled neck base is 138 mm in diameter, the phone envelope is [163.1 × 74.9 × 8.3 mm](https://www.oneplus.com/us/n200-5g/specs), and the Hosyond module uses a 165 × 125 × 15 mm envelope based on the [display’s dimensional graphic](https://manuals.plus/asin/B09XKC53NH.pdf#page=3). The two door leaves span about 176 mm closed and each travels 84 mm in the viewer. One worm-geared motor turns a shared pinion meshed with opposing racks. The doors ride on horizontal guides and park outboard of the display. Verify clearance against the shoulders and arms before fabrication. These are packaging dimensions. Before printing, check the ring against the exact crack and phone case. Support the phone by its chassis or case and leave clearance over the cracked glass. Hardware fit, linkage travel and door clearance still need validation.

## Images and schematics

- [Raised cutaway](images/robot-raised-cutaway.png) shows the battery trays, drive electronics, lift, and chest electronics.
- [Top view](images/robot-top.png) shows the chassis footprint and arm placement.
- [Underside view](images/robot-underside.png) shows the wheel and caster arrangement.
- [System schematics](docs/schematics.md) show mechanical stacking, lift motion, power distribution, and control connections.
- [Build logistics](docs/build-logistics.md) covers sourcing, assembly order, and prototype acceptance checks.


## References

- [Reachy Mini design history](https://pollen-robotics.com/blog/reachy-mini-genesis/) informed the rounded head and antennae.

- [Nori L3 reference image](https://imageio.forbes.com/specials-images/imageserve/6a84d548b87ae6b1847359ea/Nori-L3-is-a-wheeled-humanoid-robot-from-Nori-Robotics-in-San-Francisco-/0x0.jpg?height=1429&width=480&fit=bounds) informed the overall silhouette.
- [XLeRobot](https://github.com/Vector-Wangel/XLeRobot) provided the original scale reference. The assembled RÅSKOG version was [estimated at about 120 cm to the head camera](https://robotoverflow.com/en/robot-database/xlerobot/).
- [TheRobotStudio SO-101 CAD and documentation](https://github.com/TheRobotStudio/SO-ARM100) provided the arm geometry used in the renders. [Hugging Face LeRobot assembly guide](https://huggingface.co/docs/lerobot/main/assemble_so101).
