import { blankFields, corporateFields, foundationSections, type BrandProfile, type CorporateFields, type FoundationSection } from './model';

export function corporateData(profile: BrandProfile): CorporateFields {
  if (profile.corporate) return profile.corporate;
  const { identity, values, positioning } = profile.sections;
  if (profile.kind !== 'Corporate') return {
    identity: blankFields(corporateFields.identity), values: blankFields(corporateFields.values),
    positioning: blankFields(corporateFields.positioning), portfolio: blankFields(corporateFields.portfolio),
  };

  return {
    identity: { company: identity.experience, brand: identity.identity, history: identity.biography, understanding: identity.interests },
    values: { company: values.values, brand: values.attitudes, beliefs: values.beliefs, principles: values.principles },
    positioning: {
      market: positioning.strategy, differentiation: positioning.differentiation, audiences: positioning.audiences,
      objectives: positioning.goals, perception: positioning.perception,
    },
    portfolio: { ...blankFields(corporateFields.portfolio), skills: identity.skills },
  };
}

export function prepareProfile(profile: BrandProfile): BrandProfile {
  if (profile.kind !== 'Corporate' || profile.corporate) return profile;
  return { ...profile, corporate: corporateData(profile), sections: {
    ...profile.sections,
    identity: blankFields(foundationSections.identity[1]),
    values: blankFields(foundationSections.values[1]),
    positioning: blankFields(foundationSections.positioning[1]),
  } };
}

export function foundationView(profile: BrandProfile, section: FoundationSection) {
  const corporate = profile.kind === 'Corporate' ? corporateData(profile) : undefined;
  if (corporate && (section === 'identity' || section === 'values' || section === 'positioning')) {
    const titles = { identity: 'About – Markenidentität', values: 'Values & Beliefs', positioning: 'Markenpositionierung' };
    return { title: titles[section], labels: corporateFields[section], values: corporate[section] };
  }
  const titles = {
    identity: 'About Me – Persönlichkeit', values: 'Values & Beliefs', positioning: 'Persönliche Positionierung',
    strategy: 'Content-Strategie', voice: corporate ? 'Corporate Tone of Voice' : 'Persönlicher Tone of Voice',
    editorial: 'Editorial Guidelines',
  };
  const labels = section === 'strategy' ? { ...foundationSections.strategy[1], topics: 'Thematische Leitlinien' }
    : section === 'positioning' ? { ...foundationSections.positioning[1], goals: 'Persönliche Kommunikationsziele' }
    : foundationSections[section][1];
  return { title: titles[section], labels, values: profile.sections[section] };
}
