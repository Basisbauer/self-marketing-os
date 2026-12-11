import { newProfileVersion, newVersion, upsert, type BrandProfile, type ConfigurationBundle, type ProfileBundle } from './model';

export function trackProfileVersions(next: ConfigurationBundle, label: string): ConfigurationBundle {
  const latestByProfile = new Map(next.profileVersions.map(version => [version.profile.id, version]));
  const versions = next.current.profiles.flatMap(profile => {
    const references = next.current.references.filter(item => item.profileId === profile.id);
    const latest = latestByProfile.get(profile.id);
    return latest && JSON.stringify([latest.profile, latest.references]) === JSON.stringify([profile, references])
      ? [] : [newProfileVersion(profile, references, label)];
  });
  return versions.length ? { ...next, profileVersions: [...next.profileVersions, ...versions] } : next;
}

export function exportProfile(bundle: ConfigurationBundle, profile: BrandProfile): ProfileBundle {
  return {
    schemaVersion: 2, kind: 'brand-profile', profile,
    references: bundle.current.references.filter(item => item.profileId === profile.id),
    versions: bundle.profileVersions.filter(version => version.profile.id === profile.id),
  };
}

export function copyProfile(bundle: ConfigurationBundle, source: ProfileBundle, id: string, name: string, includeHistory: boolean) {
  const referenceIds = new Map<string, string>();
  function referencesForCopy(references: ProfileBundle['references']) {
    return references.map(reference => {
      const newId = referenceIds.get(reference.id) ?? crypto.randomUUID();
      referenceIds.set(reference.id, newId);
      return { ...reference, id: newId, profileId: id };
    });
  }

  return {
    ...bundle,
    current: {
      ...bundle.current,
      profiles: [...bundle.current.profiles, { ...source.profile, id, name, status: includeHistory ? source.profile.status : 'active' as const }],
      references: [...bundle.current.references, ...referencesForCopy(source.references)],
    },
    profileVersions: includeHistory ? [...bundle.profileVersions, ...source.versions.map(version => ({
      ...version, id: crypto.randomUUID(), profile: { ...version.profile, id }, references: referencesForCopy(version.references),
    }))] : bundle.profileVersions,
  };
}

export function restoreProfile(bundle: ConfigurationBundle, versionId: string): ConfigurationBundle {
  const version = bundle.profileVersions.find(item => item.id === versionId);
  if (!version) throw new Error('Diese Profilversion ist nicht verfügbar.');
  const id = version.profile.id;
  const otherReferences = bundle.current.references.filter(item => item.profileId !== id);
  const collidingIds = new Set(otherReferences.map(item => item.id));
  const references = version.references.map(item => collidingIds.has(item.id) ? { ...item, id: crypto.randomUUID() } : item);
  return {
    ...bundle,
    current: {
      ...bundle.current, profiles: upsert(bundle.current.profiles, version.profile), references: [...otherReferences, ...references],
    },
    profileVersions: [...bundle.profileVersions, newProfileVersion(version.profile, references, `Wiederhergestellt: ${version.label}`)],
  };
}

export function updateProfileTopic(bundle: ConfigurationBundle, previous: string, next: string) {
  if (previous === next) return bundle;
  const { current } = bundle;
  const profiles = current.profiles.map(profile => {
    if (!profile.relevantTopics?.includes(previous) && !profile.viewpoints.some(point => point.topic === previous)) return profile;
    return {
      ...profile,
      relevantTopics: [...new Set((profile.relevantTopics ?? []).map(topic => topic === previous ? next : topic).filter(Boolean))],
      viewpoints: profile.viewpoints.map(point => point.topic === previous ? { ...point, topic: next } : point),
    };
  });
  const references = current.references.map(item => item.topic === previous ? { ...item, topic: next } : item);
  if (profiles.every((item, index) => item === current.profiles[index]) && references.every((item, index) => item === current.references[index])) return bundle;
  const updated = { ...current, profiles, references };
  const label = next ? 'Themenfeldzuordnungen umbenannt' : 'Themenfeldzuordnungen entfernt';
  return trackProfileVersions({ ...bundle, current: updated, versions: [...bundle.versions, newVersion(updated, label)] }, label);
}
