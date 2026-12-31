{
  "patcher": {
    "fileversion": 1,
    "appversion": {
      "major": 8,
      "minor": 1,
      "revision": 2,
      "architecture": "x64",
      "modernui": 1
    },
    "classnamespace": "box",
    "rect": [
      60,
      100,
      720,
      560
    ],
    "openrect": [
      0,
      0,
      360,
      169
    ],
    "bglocked": 0,
    "openinpresentation": 1,
    "default_fontsize": 12,
    "default_fontface": 0,
    "default_fontname": "Arial",
    "gridonopen": 1,
    "gridsize": [
      8.0,
      8.0
    ],
    "gridsnaponopen": 1,
    "objectsnaponopen": 1,
    "statusbarvisible": 2,
    "toolbarvisible": 1,
    "lefttoolbarpinned": 0,
    "toptoolbarpinned": 0,
    "righttoolbarpinned": 0,
    "bottomtoolbarpinned": 0,
    "toolbars_unpinned_last_save": 0,
    "tallnewobj": 0,
    "boxanimatetime": 500,
    "enablehscroll": 1,
    "enablevscroll": 1,
    "devicewidth": 360,
    "description": "",
    "digest": "",
    "tags": "",
    "style": "",
    "subpatcher_template": "",
    "title": "WhiteKeys Live 12",
    "boxes": [
      {
        "box": {
          "id": "in",
          "maxclass": "newobj",
          "patching_rect": [
            20,
            240,
            180,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "text": "midiin"
        }
      },
      {
        "box": {
          "id": "midi",
          "maxclass": "newobj",
          "patching_rect": [
            20,
            300,
            180,
            22
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "text": "js whitekeys-midi.js"
        }
      },
      {
        "box": {
          "id": "out",
          "maxclass": "newobj",
          "patching_rect": [
            20,
            370,
            180,
            22
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "text": "midiout"
        }
      },
      {
        "box": {
          "id": "this",
          "maxclass": "newobj",
          "patching_rect": [
            280,
            240,
            180,
            22
          ],
          "numinlets": 1,
          "numoutlets": 3,
          "text": "live.thisdevice"
        }
      },
      {
        "box": {
          "id": "defer",
          "maxclass": "newobj",
          "patching_rect": [
            280,
            275,
            180,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "text": "deferlow"
        }
      },
      {
        "box": {
          "id": "init",
          "maxclass": "message",
          "patching_rect": [
            280,
            310,
            40,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "text": "init"
        }
      },
      {
        "box": {
          "id": "api",
          "maxclass": "newobj",
          "patching_rect": [
            280,
            350,
            180,
            22
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "text": "js whitekeys-api.js"
        }
      },
      {
        "box": {
          "id": "model",
          "maxclass": "newobj",
          "patching_rect": [
            280,
            410,
            180,
            22
          ],
          "numinlets": 1,
          "numoutlets": 3,
          "varname": "model",
          "text": "js whitekeys-state.js"
        }
      },
      {
        "box": {
          "id": "store",
          "maxclass": "newobj",
          "patching_rect": [
            20,
            470,
            180,
            22
          ],
          "numinlets": 1,
          "numoutlets": 3,
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "Scale state",
              "parameter_shortname": "Scale state",
              "parameter_type": 3,
              "parameter_invisible": 1
            }
          },
          "text": "pattr scale_state @bindto model @parameter_enable 1",
          "saved_object_attributes": {
            "parameter_enable": 1
          }
        }
      },
      {
        "box": {
          "id": "title",
          "maxclass": "comment",
          "patching_rect": [
            20,
            20,
            210,
            20
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "fontsize": 12,
          "fontface": 1,
          "varname": "scale_title",
          "textcolor": [
            0.8470588235294118,
            0.8705882352941177,
            0.8509803921568627,
            1
          ],
          "text": "WhiteKeys",
          "presentation": 1,
          "presentation_rect": [
            14,
            4,
            88,
            18
          ]
        }
      },
      {
        "box": {
          "id": "source",
          "maxclass": "umenu",
          "patching_rect": [
            245,
            20,
            100,
            20
          ],
          "numinlets": 1,
          "numoutlets": 3,
          "varname": "source_menu",
          "parameter_enable": 0,
          "bgcolor": [
            0.25882352941176473,
            0.29411764705882354,
            0.27058823529411763,
            1
          ],
          "textcolor": [
            0.8627450980392157,
            0.8901960784313725,
            0.8666666666666667,
            1
          ],
          "presentation": 1,
          "presentation_rect": [
            104,
            4,
            144,
            19
          ],
          "fontsize": 10,
          "bordercolor": [
            0.396078431372549,
            0.44313725490196076,
            0.40784313725490196,
            1
          ],
          "items": [
            "Local",
            ",",
            "Follow Live",
            ",",
            "Follow WhiteKeys"
          ]
        }
      },
      {
        "box": {
          "id": "keyboard",
          "maxclass": "jsui",
          "patching_rect": [
            20,
            55,
            332,
            62
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "filename": "whitekeys-keyboard.js",
          "border": 0,
          "presentation": 1,
          "presentation_rect": [
            14,
            28,
            332,
            62
          ],
          "textcolor": [
            0.8470588235294118,
            0.8705882352941177,
            0.8509803921568627,
            1
          ],
          "fontsize": 10
        }
      },
      {
        "box": {
          "id": "rootlabel",
          "maxclass": "comment",
          "patching_rect": [
            14,
            120,
            53,
            18
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "fontsize": 10,
          "textcolor": [
            0.8470588235294118,
            0.8705882352941177,
            0.8509803921568627,
            1
          ],
          "text": "Root",
          "presentation": 1,
          "presentation_rect": [
            14,
            94,
            53,
            12
          ]
        }
      },
      {
        "box": {
          "id": "root",
          "maxclass": "umenu",
          "patching_rect": [
            14,
            145,
            53,
            20
          ],
          "numinlets": 1,
          "numoutlets": 3,
          "varname": "root_menu",
          "parameter_enable": 0,
          "items": [
            "C",
            ",",
            "C#",
            ",",
            "D",
            ",",
            "Eb",
            ",",
            "E",
            ",",
            "F",
            ",",
            "F#",
            ",",
            "G",
            ",",
            "Ab",
            ",",
            "A",
            ",",
            "Bb",
            ",",
            "B"
          ],
          "fontsize": 10,
          "bgcolor": [
            0.25882352941176473,
            0.29411764705882354,
            0.27058823529411763,
            1
          ],
          "textcolor": [
            0.8627450980392157,
            0.8901960784313725,
            0.8666666666666667,
            1
          ],
          "presentation": 1,
          "presentation_rect": [
            14,
            106,
            53,
            18
          ],
          "bordercolor": [
            0.396078431372549,
            0.44313725490196076,
            0.40784313725490196,
            1
          ]
        }
      },
      {
        "box": {
          "id": "rootprep",
          "maxclass": "newobj",
          "patching_rect": [
            14,
            190,
            180,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "text": "prepend rootselect"
        }
      },
      {
        "box": {
          "id": "scalelabel",
          "maxclass": "comment",
          "patching_rect": [
            75,
            120,
            129,
            18
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "fontsize": 10,
          "textcolor": [
            0.8470588235294118,
            0.8705882352941177,
            0.8509803921568627,
            1
          ],
          "text": "Scale",
          "presentation": 1,
          "presentation_rect": [
            75,
            94,
            129,
            12
          ]
        }
      },
      {
        "box": {
          "id": "scale",
          "maxclass": "umenu",
          "patching_rect": [
            75,
            145,
            129,
            20
          ],
          "numinlets": 1,
          "numoutlets": 3,
          "varname": "scale_menu",
          "parameter_enable": 0,
          "items": [
            "Major",
            ",",
            "Minor",
            ",",
            "Dorian",
            ",",
            "Mixolydian",
            ",",
            "Lydian",
            ",",
            "Phrygian",
            ",",
            "Locrian",
            ",",
            "Harmonic Minor",
            ",",
            "Melodic Minor",
            ",",
            "Major Pentatonic",
            ",",
            "Minor Pentatonic",
            ",",
            "Whole Tone",
            ",",
            "Custom"
          ],
          "fontsize": 10,
          "bgcolor": [
            0.25882352941176473,
            0.29411764705882354,
            0.27058823529411763,
            1
          ],
          "textcolor": [
            0.8627450980392157,
            0.8901960784313725,
            0.8666666666666667,
            1
          ],
          "presentation": 1,
          "presentation_rect": [
            75,
            106,
            129,
            18
          ],
          "bordercolor": [
            0.396078431372549,
            0.44313725490196076,
            0.40784313725490196,
            1
          ]
        }
      },
      {
        "box": {
          "id": "scaleprep",
          "maxclass": "newobj",
          "patching_rect": [
            75,
            190,
            180,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "text": "prepend scaleselect"
        }
      },
      {
        "box": {
          "id": "blacklabel",
          "maxclass": "comment",
          "patching_rect": [
            212,
            120,
            83,
            18
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "fontsize": 10,
          "textcolor": [
            0.8470588235294118,
            0.8705882352941177,
            0.8509803921568627,
            1
          ],
          "text": "Black Keys",
          "presentation": 1,
          "presentation_rect": [
            212,
            94,
            134,
            12
          ]
        }
      },
      {
        "box": {
          "id": "black",
          "maxclass": "umenu",
          "patching_rect": [
            212,
            145,
            83,
            20
          ],
          "numinlets": 1,
          "numoutlets": 3,
          "varname": "black_menu",
          "parameter_enable": 0,
          "items": [
            "Pass",
            ",",
            "Ignore"
          ],
          "fontsize": 10,
          "bgcolor": [
            0.25882352941176473,
            0.29411764705882354,
            0.27058823529411763,
            1
          ],
          "textcolor": [
            0.8627450980392157,
            0.8901960784313725,
            0.8666666666666667,
            1
          ],
          "presentation": 1,
          "presentation_rect": [
            212,
            106,
            134,
            18
          ],
          "bordercolor": [
            0.396078431372549,
            0.44313725490196076,
            0.40784313725490196,
            1
          ]
        }
      },
      {
        "box": {
          "id": "blackprep",
          "maxclass": "newobj",
          "patching_rect": [
            212,
            190,
            180,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "text": "prepend blackselect"
        }
      },
      {
        "box": {
          "id": "panic",
          "maxclass": "textbutton",
          "patching_rect": [
            302,
            145,
            44,
            20
          ],
          "numinlets": 1,
          "numoutlets": 3,
          "mode": 0,
          "fontsize": 10,
          "bgcolor": [
            0.25882352941176473,
            0.29411764705882354,
            0.27058823529411763,
            1
          ],
          "textcolor": [
            0.8627450980392157,
            0.8901960784313725,
            0.8666666666666667,
            1
          ],
          "text": "Panic",
          "presentation": 1,
          "presentation_rect": [
            302,
            4,
            44,
            19
          ],
          "bordercolor": [
            0.396078431372549,
            0.44313725490196076,
            0.40784313725490196,
            1
          ]
        }
      },
      {
        "box": {
          "id": "panicmsg",
          "maxclass": "message",
          "patching_rect": [
            210,
            205,
            55,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "text": "panic"
        }
      },
      {
        "box": {
          "id": "status",
          "maxclass": "comment",
          "patching_rect": [
            20,
            520,
            177,
            18
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "fontsize": 10,
          "varname": "status_label",
          "textcolor": [
            0.8470588235294118,
            0.8705882352941177,
            0.8509803921568627,
            1
          ],
          "text": "Live unavailable",
          "presentation": 1,
          "presentation_rect": [
            14,
            148,
            177,
            17
          ]
        }
      },
      {
        "box": {
          "id": "sourceprep",
          "maxclass": "newobj",
          "patching_rect": [
            245,
            190,
            180,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "text": "prepend sourceselect"
        }
      },
      {
        "box": {
          "id": "host",
          "maxclass": "textbutton",
          "patching_rect": [
            302,
            145,
            20,
            19
          ],
          "numinlets": 1,
          "numoutlets": 3,
          "presentation": 1,
          "presentation_rect": [
            251,
            4,
            45,
            19
          ],
          "varname": "host_toggle",
          "ignoreclick": 0,
          "bgcolor": [
            0.2588,
            0.2941,
            0.2706,
            1
          ],
          "hint": "Toggle the single active Host. Following WhiteKeys switches to Local.",
          "mode": 1,
          "text": "Host",
          "texton": "Host",
          "textcolor": [
            0.8470588235294118,
            0.8705882352941177,
            0.8509803921568627,
            1
          ],
          "textoncolor": [
            0.12549019607843137,
            0.18823529411764706,
            0.12941176470588237,
            1
          ],
          "bgoncolor": [
            0.9490196078431372,
            0.788235294117647,
            0.2980392156862745,
            1
          ],
          "usebgoncolor": 1
        }
      },
      {
        "box": {
          "id": "hostprep",
          "maxclass": "newobj",
          "text": "prepend hostselect",
          "patching_rect": [
            350,
            240,
            110,
            20
          ],
          "numinlets": 1,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "sourceinfo",
          "maxclass": "comment",
          "patching_rect": [
            200,
            520,
            154,
            18
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "fontsize": 10,
          "varname": "source_status",
          "textcolor": [
            0.8470588235294118,
            0.8705882352941177,
            0.8509803921568627,
            1
          ],
          "text": "Live unavailable",
          "presentation": 1,
          "presentation_rect": [
            192,
            148,
            154,
            17
          ],
          "textjustification": 2
        }
      },
      {
        "box": {
          "id": "sharing",
          "maxclass": "newobj",
          "text": "js whitekeys-sharing.js",
          "patching_rect": [
            400,
            400,
            170,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "anchor",
          "varname": "song_anchor",
          "maxclass": "newobj",
          "text": "live.object",
          "patching_rect": [
            400,
            430,
            170,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1,
          "saved_object_attributes": {
            "_persistence": 1
          }
        }
      },
      {
        "box": {
          "id": "anchorprep",
          "maxclass": "newobj",
          "text": "prepend nativeanchor",
          "patching_rect": [
            400,
            460,
            140,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "enrollment",
          "maxclass": "live.numbox",
          "patching_rect": [
            400,
            490,
            80,
            20
          ],
          "parameter_enable": 1,
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "WhiteKeys sharing enrollment",
              "parameter_shortname": "WK enrollment",
              "parameter_type": 1,
              "parameter_invisible": 0,
              "parameter_mmin": 0,
              "parameter_mmax": 1,
              "parameter_initial_enable": 1,
              "parameter_initial": [
                1
              ]
            }
          }
        }
      },
      {
        "box": {
          "id": "scalechange",
          "maxclass": "newobj",
          "text": "receive whitekeys_scale_v1",
          "patching_rect": [
            470,
            310,
            180,
            22
          ],
          "numinlets": 0,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "scalepush",
          "maxclass": "newobj",
          "text": "prepend sharingupdate",
          "patching_rect": [
            470,
            345,
            155,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1
        }
      },
      {
        "box": {
          "id": "play",
          "maxclass": "textbutton",
          "patching_rect": [
            380,
            55,
            42,
            19
          ],
          "numinlets": 1,
          "numoutlets": 3,
          "presentation": 1,
          "presentation_rect": [
            260,
            127,
            42,
            19
          ],
          "varname": "play_view",
          "parameter_enable": 0,
          "ignoreclick": 0,
          "mode": 1,
          "fontsize": 10.5,
          "fontface": 1,
          "text": "Play",
          "texton": "Play",
          "textcolor": [
            0.8,
            0.8431372549019608,
            0.8313725490196079,
            1
          ],
          "bgcolor": [
            0.09019607843137255,
            0.11372549019607843,
            0.10980392156862745,
            1
          ],
          "textoncolor": [
            0.09019607843137255,
            0.16470588235294117,
            0.13725490196078433,
            1
          ],
          "bgoncolor": [
            0.5176470588235295,
            0.8941176470588236,
            0.7333333333333333,
            1
          ],
          "usebgoncolor": 1,
          "hint": "Play the mapped note without changing the scale."
        }
      },
      {
        "box": {
          "id": "playmsg",
          "maxclass": "message",
          "patching_rect": [
            380,
            88,
            90,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1,
          "text": "viewselect 0"
        }
      },
      {
        "box": {
          "id": "edit",
          "maxclass": "textbutton",
          "patching_rect": [
            490,
            55,
            42,
            19
          ],
          "numinlets": 1,
          "numoutlets": 3,
          "presentation": 1,
          "presentation_rect": [
            304,
            127,
            42,
            19
          ],
          "varname": "edit_view",
          "parameter_enable": 0,
          "ignoreclick": 0,
          "mode": 1,
          "fontsize": 10.5,
          "fontface": 1,
          "text": "Edit",
          "texton": "Edit",
          "textcolor": [
            0.8,
            0.8431372549019608,
            0.8313725490196079,
            1
          ],
          "bgcolor": [
            0.09019607843137255,
            0.11372549019607843,
            0.10980392156862745,
            1
          ],
          "textoncolor": [
            0.21176470588235294,
            0.1411764705882353,
            0.06274509803921569,
            1
          ],
          "bgoncolor": [
            1.0,
            0.7450980392156863,
            0.3411764705882353,
            1
          ],
          "usebgoncolor": 1,
          "hint": "Edit the Local scale. Option-click to audition the original note."
        }
      },
      {
        "box": {
          "id": "editmsg",
          "maxclass": "message",
          "patching_rect": [
            490,
            88,
            90,
            22
          ],
          "numinlets": 2,
          "numoutlets": 1,
          "text": "viewselect 1"
        }
      },
      {
        "box": {
          "id": "root_status",
          "maxclass": "comment",
          "patching_rect": [
            506,
            122,
            118,
            17
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "fontsize": 10,
          "varname": "root_status",
          "textcolor": [
            0.5176470588235295,
            0.8941176470588236,
            0.7333333333333333,
            1
          ],
          "text": "Root +1 oct",
          "presentation": 1,
          "presentation_rect": [
            139,
            128,
            118,
            17
          ]
        }
      },
      {
        "box": {
          "id": "key_status",
          "maxclass": "comment",
          "patching_rect": [
            376,
            122,
            124,
            17
          ],
          "numinlets": 1,
          "numoutlets": 0,
          "fontsize": 10,
          "varname": "key_status",
          "textcolor": [
            1,
            0.7450980392156863,
            0.3411764705882353,
            1
          ],
          "text": "Select a key",
          "presentation": 1,
          "presentation_rect": [
            14,
            128,
            124,
            17
          ]
        }
      }
    ],
    "lines": [
      {
        "patchline": {
          "source": [
            "root",
            0
          ],
          "destination": [
            "rootprep",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "rootprep",
            0
          ],
          "destination": [
            "model",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "scale",
            0
          ],
          "destination": [
            "scaleprep",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "scaleprep",
            0
          ],
          "destination": [
            "model",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "black",
            0
          ],
          "destination": [
            "blackprep",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "blackprep",
            0
          ],
          "destination": [
            "model",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "in",
            0
          ],
          "destination": [
            "midi",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "midi",
            0
          ],
          "destination": [
            "out",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "this",
            0
          ],
          "destination": [
            "defer",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "defer",
            0
          ],
          "destination": [
            "init",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "init",
            0
          ],
          "destination": [
            "api",
            0
          ],
          "order": 1
        }
      },
      {
        "patchline": {
          "source": [
            "init",
            0
          ],
          "destination": [
            "model",
            0
          ],
          "order": 0
        }
      },
      {
        "patchline": {
          "source": [
            "api",
            0
          ],
          "destination": [
            "model",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "model",
            0
          ],
          "destination": [
            "midi",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "keyboard",
            0
          ],
          "destination": [
            "model",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "source",
            0
          ],
          "destination": [
            "sourceprep",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "sourceprep",
            0
          ],
          "destination": [
            "model",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "panic",
            0
          ],
          "destination": [
            "panicmsg",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "panicmsg",
            0
          ],
          "destination": [
            "midi",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "midi",
            1
          ],
          "destination": [
            "keyboard",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "model",
            1
          ],
          "destination": [
            "keyboard",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "host",
            0
          ],
          "destination": [
            "hostprep",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "hostprep",
            0
          ],
          "destination": [
            "model",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "init",
            0
          ],
          "destination": [
            "sharing",
            0
          ],
          "order": 2
        }
      },
      {
        "patchline": {
          "source": [
            "model",
            2
          ],
          "destination": [
            "sharing",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "anchor",
            0
          ],
          "destination": [
            "anchorprep",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "anchorprep",
            0
          ],
          "destination": [
            "sharing",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "scalechange",
            0
          ],
          "destination": [
            "scalepush",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "scalepush",
            0
          ],
          "destination": [
            "sharing",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "init",
            0
          ],
          "destination": [
            "keyboard",
            0
          ],
          "order": 3
        }
      },
      {
        "patchline": {
          "source": [
            "play",
            0
          ],
          "destination": [
            "playmsg",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "playmsg",
            0
          ],
          "destination": [
            "keyboard",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "edit",
            0
          ],
          "destination": [
            "editmsg",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "editmsg",
            0
          ],
          "destination": [
            "keyboard",
            0
          ]
        }
      }
    ],
    "dependency_cache": [
      {
        "name": "whitekeys-midi.js",
        "bootpath": ".",
        "patcherrelativepath": ".",
        "type": "TEXT",
        "implicit": 1
      },
      {
        "name": "whitekeys-api.js",
        "bootpath": ".",
        "patcherrelativepath": ".",
        "type": "TEXT",
        "implicit": 1
      },
      {
        "name": "whitekeys-state.js",
        "bootpath": ".",
        "patcherrelativepath": ".",
        "type": "TEXT",
        "implicit": 1
      },
      {
        "name": "whitekeys-keyboard.js",
        "bootpath": ".",
        "patcherrelativepath": ".",
        "type": "TEXT",
        "implicit": 1
      },
      {
        "name": "whitekeys-sharing.js",
        "bootpath": ".",
        "patcherrelativepath": ".",
        "type": "TEXT",
        "implicit": 1
      }
    ],
    "latency": 0,
    "project": {
      "version": 1,
      "creationdate": 3590052786,
      "modificationdate": 3590052786,
      "viewrect": [
        0.0,
        0.0,
        300.0,
        500.0
      ],
      "autoorganize": 1,
      "hideprojectwindow": 1,
      "showdependencies": 1,
      "autolocalize": 0,
      "contents": {
        "patchers": {},
        "code": {
          "whitekeys-midi.js": {
            "kind": "javascript",
            "local": 1
          },
          "whitekeys-api.js": {
            "kind": "javascript",
            "local": 1
          },
          "whitekeys-state.js": {
            "kind": "javascript",
            "local": 1
          },
          "whitekeys-keyboard.js": {
            "kind": "javascript",
            "local": 1
          }
        }
      },
      "layout": {},
      "searchpath": {},
      "detailsvisible": 0,
      "amxdtype": 1835887981,
      "readonly": 0,
      "devpathtype": 0,
      "devpath": ".",
      "sortmode": 0,
      "viewmode": 0
    },
    "autosave": 0,
    "bgcolor": [
      0.14901960784313725,
      0.16862745098039217,
      0.16862745098039217,
      1
    ],
    "parameters": {
      "store": [
        "Scale state",
        "Scale state",
        0
      ],
      "parameterbanks": {
        "0": {
          "index": 0,
          "name": "",
          "parameters": [
            "-",
            "-",
            "-",
            "-",
            "-",
            "-",
            "-",
            "-"
          ]
        }
      },
      "inherited_shortname": 1,
      "enrollment": [
        "WhiteKeys sharing enrollment",
        "WK enrollment",
        0
      ]
    }
  }
}
