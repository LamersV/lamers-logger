export const circularReplacer = () => {
  const seen = new WeakSet();

  return (key: string, value: any): any => {
    // If value is an object and not null
    if (typeof value === 'object' && value !== null) {
      // Check if we've seen this object before - indicates circular reference
      if (seen.has(value)) {
        return '[Circular Reference]';
      }

      // Add the value to our set of seen objects
      seen.add(value);
    }

    // Return the value normally
    return value;
  };
};

export const safeStringify = (obj: any): string => {
  try {
    return JSON.stringify(obj, circularReplacer(), 2);
  }
  catch (error) {
    return `[Error serializing object: ${error instanceof Error ? error.message : String(error)}]`;
  }
};