# System schematics

Concept diagrams for component placement and interfaces. Connector pinouts, circuit ratings, and fabrication dimensions are pending hardware selection.

## Mechanical layout and moving stages

```mermaid
flowchart TD
    head["Landscape Nord N100 · eyes and microphone"] --- neck["Six-servo rotary Stewart neck"]
    neck --- chest["Moving chest · computer, control and audio boards"]
    chest --- door["Opposing sliding doors · hidden display"]
    chest --- left["Left SO-101 · covers, camera and gripper"]
    chest --- right["Right SO-101 · covers, camera and gripper"]
    chest --- inner["Inner sleeve · follows chest through 200 mm"]
    inner --- middle["Middle sleeve · moves 100 mm in the model"]
    middle --- outer["Outer sleeve · fixed to chassis"]
    chest --- guide["Keyed aluminum guide · lateral support"]
    chest --- rod["Linear actuator rod · vertical motion"]
    guide --- base["Base bulkhead and chassis"]
    rod --- base
    outer --- base
    base --- wheels["Two powered side wheels and two passive rear casters"]
    base --- packs["Two low LFP trays and a separate controller bay"]
```

| Stage | Lowered travel | Raised travel |
| --- | ---: | ---: |
| Outer sleeve relative to base | 0 mm | 0 mm |
| Middle sleeve relative to base | 0 mm | 100 mm |
| Inner sleeve and chest relative to base | 0 mm | 200 mm |
| Floor to top of original head | 1000 mm | 1200 mm |

The middle-stage motion describes the viewer. A physical design still needs a mechanism that controls how the sleeves extend and retract. The chest and base are joined by a protected moving cable loop.

## Electrical power architecture

```mermaid
flowchart LR
    L["LFP pack A"] --> P["Pack configuration and protection · pending"]
    R["LFP pack B"] --> P
    P --> D["Protected distribution"]
    D --> DR["Drive controllers"]
    DR --> M["Left and right brushless motors"]
    D --> LD["Actuator power and control stage"]
    LD --> A["Lift actuator"]
    D --> S["SO-101 power branch · match servo rating"]
    D --> N["Neck servo and chest door power · match selected actuators"]
    D --> C["Regulated compute and accessory power"]
    C --> H["Computer, display, cameras and audio"]
```

The two pack arrows show system membership. The connection between packs depends on the selected pack and BMS documentation. The model includes a deck stop button. Its physical stop circuit and behavior remain to be specified.

## Control and data

```mermaid
flowchart LR
    CPU["Raspberry Pi or Jetson Orin Nano 8GB"] --> DC["Drive interface"] --> D["Drive controllers"]
    CPU --> LC["Lift interface"] --> LA["Actuator controller and limit feedback"]
    CPU --> SB["SO-101 servo interfaces"] --> AR["Two follower arms"]
    WC["Two wrist cameras"] --> CPU
    NORD["Nord N100 · eye animation and voice input"] --> CPU
    CPU --> NC["Neck controller"] --> NS["Six Stewart servos"]
    CPU --> DOOR["Door controller · end stops and obstruction detection"]
    DOOR --> WORM["Worm gearmotor and shared pinion"]
    WORM --> RACKS["Opposing racks slide the doors apart"]
    CPU --> MEDIA["Supported media player"] --> DISPLAY["Display behind sliding chest doors"]
    MEDIA --> AMP["Audio output"]
```

Verify the protocol and available I/O for the selected drive and lift controllers before choosing the compute carrier, hubs, and cable harness.
