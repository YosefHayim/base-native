import { useId } from 'react'
import Svg, {
  Circle,
  Defs,
  Ellipse,
  G,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg'

interface FadeProps {
  id: string
  from: string
  to: string
}

export const RIDGE_PHOTO_RATIO = 3 / 2

// A drawn photo: a walker looks into the sunrise. Its colors are those of the
// morning, in light and in dark.
export function RidgePhoto() {
  const id = useId()

  function nameFill(name: string) {
    return `${id}-${name}`
  }

  function pointToFill(name: string) {
    return `url(#${nameFill(name)})`
  }

  return (
    <Svg height="100%" viewBox="0 0 1200 800" width="100%">
      <Defs>
        <LinearGradient id={nameFill('sky')} x1="0" x2="0" y1="0" y2="1">
          <Stop offset="0" stopColor="#3d5276" />
          <Stop offset="0.38" stopColor="#8b8ba4" />
          <Stop offset="0.68" stopColor="#e6b18f" />
          <Stop offset="1" stopColor="#fbd9a6" />
        </LinearGradient>
        <RadialGradient
          cx="430"
          cy="372"
          gradientUnits="userSpaceOnUse"
          id={nameFill('glow')}
          r="520"
        >
          <Stop offset="0" stopColor="#fff3cf" stopOpacity="1" />
          <Stop offset="0.16" stopColor="#ffdfa3" stopOpacity="0.75" />
          <Stop offset="0.5" stopColor="#f9b680" stopOpacity="0.28" />
          <Stop offset="1" stopColor="#f0a070" stopOpacity="0" />
        </RadialGradient>
        <Fade from="#a98c98" id={nameFill('far')} to="#edbf9d" />
        <Fade from="#7f7488" id={nameFill('middle')} to="#d3a390" />
        <Fade from="#565a72" id={nameFill('near')} to="#a98684" />
        <Fade from="#343c50" id={nameFill('close')} to="#6d5f68" />
        <Fade from="#1b2230" id={nameFill('ground')} to="#0d1119" />
        <LinearGradient id={nameFill('coat')} x1="0" x2="1" y1="0" y2="0.25">
          <Stop offset="0" stopColor="#ec8a5a" />
          <Stop offset="0.22" stopColor="#b5472f" />
          <Stop offset="1" stopColor="#5e2322" />
        </LinearGradient>
        <LinearGradient id={nameFill('bag')} x1="0" x2="1" y1="0" y2="0.3">
          <Stop offset="0" stopColor="#dcae63" />
          <Stop offset="0.3" stopColor="#8a6433" />
          <Stop offset="1" stopColor="#4a3622" />
        </LinearGradient>
        <LinearGradient id={nameFill('hair')} x1="0" x2="1" y1="0" y2="0.2">
          <Stop offset="0" stopColor="#d98b55" />
          <Stop offset="0.25" stopColor="#5b3326" />
          <Stop offset="1" stopColor="#231614" />
        </LinearGradient>
      </Defs>

      <Rect fill={pointToFill('sky')} height={800} width={1200} />
      <G fill="#f7cfae" opacity={0.34}>
        <Ellipse cx={890} cy={176} rx={250} ry={7} />
        <Ellipse cx={1010} cy={194} rx={170} ry={5} />
        <Ellipse cx={210} cy={232} rx={230} ry={6} />
        <Ellipse cx={690} cy={250} rx={120} ry={4} />
      </G>
      <Rect fill={pointToFill('glow')} height={800} width={1200} />
      <Circle cx={430} cy={372} fill="#fffaf0" r={33} />

      <Path
        d="M0 420 L70 396 128 410 214 352 262 374 318 346 392 398 470 384 548 412 640 366 706 388 788 322 846 350 902 330 986 384 1060 362 1128 392 1200 370 V800 H0Z"
        fill={pointToFill('far')}
      />
      <Path
        d="M0 452 L92 470 178 428 240 444 330 470 430 458 520 484 612 446 700 462 790 414 868 440 946 402 1032 446 1110 428 1200 456 V800 H0Z"
        fill={pointToFill('middle')}
      />
      <Path
        d="M0 540 L84 502 150 516 246 470 318 502 412 536 520 520 636 552 742 518 850 536 958 482 1040 508 1118 478 1200 506 V800 H0Z"
        fill={pointToFill('near')}
      />
      <Path
        d="M0 588 L110 560 206 582 300 548 398 596 516 618 640 604 760 634 884 590 990 604 1094 560 1200 582 V800 H0Z"
        fill={pointToFill('close')}
      />
      <Path
        d="M0 726 C120 700 210 716 330 704 S520 690 610 668 S740 640 826 646 S980 676 1060 670 S1160 650 1200 656 V800 H0Z"
        fill={pointToFill('ground')}
      />
      <Path
        d="M330 704 C450 696 540 688 610 668 S740 640 826 646"
        fill="none"
        opacity={0.55}
        stroke="#f4b27c"
        strokeWidth={2.5}
      />

      <G>
        <Path
          d="M768 520 C764 566 766 606 762 650 L790 652 C794 616 800 586 804 556 C808 588 812 618 814 652 L842 652 C842 606 846 560 838 520Z"
          fill="#1d2433"
        />
        <Path
          d="M768 524 C764 566 767 606 763 648"
          fill="none"
          stroke="#c98a66"
          strokeLinecap="round"
          strokeWidth={2.5}
        />
        <Path
          d="M752 652 C752 642 764 638 776 640 L792 642 V656 H752Z M812 656 V642 C824 636 846 640 850 656Z"
          fill="#0d1119"
        />
        <Path
          d="M789 392 C768 396 752 406 746 428 C740 456 738 488 736 518 C735 528 748 532 752 522 L760 482 L762 534 C786 542 822 542 846 534 L846 480 L856 520 C860 530 872 526 870 516 C866 486 864 454 856 428 C850 408 836 396 816 392Z"
          fill={pointToFill('coat')}
        />
        <Path
          d="M770 414 C770 402 784 398 803 398 S838 402 838 414 L842 496 C842 510 832 514 803 514 S766 510 766 496Z"
          fill={pointToFill('bag')}
        />
        <Path
          d="M768 444 C790 450 818 450 840 444 M784 470 H824 V500 H784Z"
          fill="none"
          opacity={0.45}
          stroke="#2c1f14"
          strokeWidth={2.5}
        />
        <Path
          d="M772 412 C771 440 768 470 768 496"
          fill="none"
          stroke="#f6cd86"
          strokeLinecap="round"
          strokeWidth={2.5}
        />
        <Path d="M790 372 H816 V398 C808 404 798 404 790 398Z" fill="#7b4433" />
        <Path
          d="M803 326 C783 326 773 341 774 358 C775 378 787 390 803 390 S831 378 832 358 C833 341 823 326 803 326Z"
          fill={pointToFill('hair')}
        />
        <Circle cx={805} cy={319} fill={pointToFill('hair')} r={13} />
        <Path
          d="M775 350 C774 366 780 380 790 386"
          fill="none"
          stroke="#ffd29a"
          strokeLinecap="round"
          strokeWidth={2.2}
        />
      </G>

      <G fill="#121824">
        <Path d="M932 676 L940 632 946 676Z M944 678 L956 622 962 678Z M960 680 L974 640 976 680Z" />
        <Path d="M1050 676 L1056 646 1062 676Z M1064 676 L1078 628 1082 676Z" />
      </G>
    </Svg>
  )
}

function Fade({ id, from, to }: FadeProps) {
  return (
    <LinearGradient id={id} x1="0" x2="0" y1="0" y2="1">
      <Stop offset="0" stopColor={from} />
      <Stop offset="0.75" stopColor={to} />
    </LinearGradient>
  )
}
