import { afterEach, describe, expect, it, vi } from "vitest";
import { ref } from "vue";
import { useFormField } from "../../../form-builder/src/composables/form-fields";
import * as formElementsModule from "../../../form-builder/src/utils/default-form-elements";
import { fieldProps } from "../../../form-builder/src/utils/field-props";
import {
  cn,
  eq,
  eqRegExp,
  getValueParts,
} from "../../../form-builder/src/utils/utils";

describe("form-builder utils test suite", () => {
  it("cn should merge and deduplicate tailwind classes", () => {
    expect(cn("px-2 py-1", "px-4")).toBe("py-1 px-4");
    expect(cn("text-sm", false && "hidden", "font-bold")).toBe(
      "text-sm font-bold",
    );
  });

  it("getValueParts should split comma-separated values with defaults", () => {
    expect(getValueParts("1,10")).toEqual(["1", "10"]);
    expect(getValueParts("5")).toEqual(["5", ""]);
    expect(getValueParts("")).toEqual(["", ""]);
  });

  it("eqRegExp should compare source and sorted flags", () => {
    expect(eqRegExp(/abc/gi, /abc/ig)).toBe(true);
    expect(eqRegExp(/abc/g, /def/g)).toBe(false);
    expect(eqRegExp(/abc/g, /abc/i)).toBe(false);
  });

  it("eq should compare primitives, Dates, RegExps, and nested objects", () => {
    expect(eq(1, 1)).toBe(true);
    expect(eq("a", "b")).toBe(false);
    expect(eq(new Date(1000), new Date(1000))).toBe(true);
    expect(eq(new Date(1000), new Date(2000))).toBe(false);
    expect(eq(/foo/gi, /foo/ig)).toBe(true);
    expect(eq(new Map(), new Map())).toBe(false);
    expect(eq(new Set(), new Set())).toBe(false);
    expect(eq({ a: { b: 1 } }, { a: { b: 1 } })).toBe(true);
    expect(eq({ a: { b: 1 } }, { a: { b: 2 } })).toBe(false);
    expect(eq({ a: { b: 1 } }, { a: { b: 1 } }, false)).toBe(false);
    expect(eq({ a: 1 }, { a: 1, b: 2 })).toBe(false);
    expect(eq({ __key: "1", a: 1 }, { __key: "2", a: 1 })).toBe(false);
  });

  it("fieldProps and defaultFormElements should define valid field metadata", () => {
    expect(fieldProps.length).toBeGreaterThan(0);
    for (const prop of fieldProps) {
      expect(prop.name).toBeTruthy();
      expect(prop.tooltip).toBeTruthy();
      expect(prop.icon).toBeDefined();
    }

    expect(formElementsModule.defaultFormElements.length).toBeGreaterThan(0);
    for (const element of formElementsModule.defaultFormElements) {
      expect(element.$formkit).toBeTruthy();
      expect(element.name).toBeTruthy();
      expect(element.label).toBeTruthy();
    }
  });
});

describe("useFormField setter and parameterized validation test suite", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("should update label, placeholder, help, and validationStringLength", () => {
    const mockSchema = ref([
      {
        $formkit: "text",
        label: "initial",
        placeholder: "enter",
        help: "help",
        validation: "",
      },
    ]);
    const selectedIndex = ref(0);

    vi.spyOn(formElementsModule, "formSchema", "get").mockReturnValue(
      mockSchema,
    );
    vi.spyOn(formElementsModule, "selectedIndex", "get").mockReturnValue(
      selectedIndex,
    );

    const {
      label,
      placeholder,
      help,
      validationStringLength,
      updateValidationString,
    } = useFormField();

    expect(validationStringLength.value).toBe(0);

    label.value = "Updated Label";
    placeholder.value = "Updated Placeholder";
    help.value = "Updated Help";

    expect(mockSchema.value[0].label).toBe("Updated Label");
    expect(mockSchema.value[0].placeholder).toBe("Updated Placeholder");
    expect(mockSchema.value[0].help).toBe("Updated Help");

    updateValidationString("required");
    updateValidationString("length:5", true);
    expect(validationStringLength.value).toBe(2);
    expect(mockSchema.value[0].validation).toBe("required|length:5");

    updateValidationString("length:5", false);
    expect(mockSchema.value[0].validation).toBe("required");
    expect(validationStringLength.value).toBe(1);
  });
});
